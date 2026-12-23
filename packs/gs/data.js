// GS Companion pack: game data for Golden Sun, The Lost Age (GBA) and Dark Dawn (DS). GPL-3.0-or-later.
// Facts here are general game knowledge written by hand, checked against the Golden Sun Universe wiki (goldensunwiki.net)
// where it had them; nothing is copied from the ROMs. Memory addresses (live) were found with the games and checked against
// their own menus: see packs/gs/RAM.md.
//
// Each game: { title, short, system, playable, checked, ... }
//   party:     [[name, element, where they join, character slot in memory], ...]   DJINN page
//   djinn:     { Venus: [[name, where], ...], Mercury, Mars, Jupiter }   DJINN page; "fight it" = you battle the Djinni
//   summons:   [[name, [Venus, Mercury, Mars, Jupiter] Djinn needed, how you get it], ...]   DJINN page
//   psy:       [[item or skill, what it gives, where, read], ...]  DJINN page (field Psynergy); read is { i: item id } or
//              { p: Psynergy id } (learned), how the page sees it in memory; none = ticked by hand
//   live:      where the game keeps things in memory (packs/gs/RAM.md); djinnBit(e, i) gives a Djinni's place there
//   places:    [[place, what happens, [things there], boss], ...]  MAP, the story path in order
//   bosses:    [[boss, where, tip], ...]                           HELP, hidden until asked for
//   missables: [...], tips: [...]                                  HELP
var GS = (function () {
  'use strict';

  var ELEMENTS = ['Venus', 'Mercury', 'Mars', 'Jupiter'];

  // The four elemental summon lines, the same in every game.
  var BASE_SUMMONS = [
    ['Venus', [1, 0, 0, 0]], ['Ramses', [2, 0, 0, 0]], ['Cybele', [3, 0, 0, 0]], ['Judgment', [4, 0, 0, 0]],
    ['Mercury', [0, 1, 0, 0]], ['Nereid', [0, 2, 0, 0]], ['Neptune', [0, 3, 0, 0]], ['Boreas', [0, 4, 0, 0]],
    ['Mars', [0, 0, 1, 0]], ['Kirin', [0, 0, 2, 0]], ['Tiamat', [0, 0, 3, 0]], ['Meteor', [0, 0, 4, 0]],
    ['Jupiter', [0, 0, 0, 1]], ['Atalanta', [0, 0, 0, 2]], ['Procne', [0, 0, 0, 3]], ['Thor', [0, 0, 0, 4]]
  ].map(function (s) { return [s[0], s[1], 'Djinn on standby']; });

  // ------------------------------------------------------------------ Golden Sun (GBA, 2001)
  var GS1 = {
    title: 'Golden Sun', short: 'GS', system: 'GBA', playable: true, checked: false,
    // EWRAM 0x02000000 is offset 0x8000. Characters 0x14C bytes apart in the order Isaac, Garet, Ivan, Mia (party: c).
    live: { sys: 'gba', flags: 0x8040, chars: 0x8500, map: 0x8400, foes: 0x38878, summons: 0x824C },
    djinnBit: function (e, i) { return i; },
    party: [
      ['Isaac', 'Venus', 'Vale (start)', 0], ['Garet', 'Mars', 'Vale (start)', 1],
      ['Ivan', 'Jupiter', 'Vault; leaves, then rejoins in Goma Cave', 2], ['Mia', 'Mercury', 'Mercury Lighthouse', 3]
    ],
    djinn: {
      Venus: [['Flint', 'Given on first leaving Vale'], ['Granite', 'Kolima: fenced area behind a treehouse'], ['Quartz', 'Mogall Forest, late part: fight it'],
        ['Vine', 'Angara world map, round island west of the Lamakan exit: fight it'], ['Sap', 'Vault Cave (optional), after ringing the town bell'],
        ['Ground', 'Kalay Docks, top of the dirt mound'], ['Bane', 'Crossbone Isle 6F puzzle room (needs Halt)']],
      Mercury: [['Fizz', 'Comes with Mia, Mercury Lighthouse'], ['Sleet', 'Mercury Lighthouse, room behind the waterfall: fight it'],
        ['Mist', 'Xian, north-east: freeze the woman\'s puddle'], ['Spritz', 'Altin Peak, lower part by the mine cart: fight it'],
        ['Hail', 'Gondowan world map, south-west of Altmiller Cave: fight it'], ['Tonic', 'Lunpa Fortress, after Toadonpa and Donpa\'s room'],
        ['Dew', 'Suhalla Gate, 3rd screen, foot of the cliff: fight it']],
      Mars: [['Forge', 'Goma Cave, earth pillar to a ledge: fight it'], ['Fever', 'Imil Falls Cave: slide the snowman down the ice river'],
        ['Corona', 'Angara world map, north of Xian: fight it'], ['Scorch', 'Kalay Tunnel: push the statue to drain the lake'],
        ['Ember', 'Tolbi, upper right: Growth and Frost on the puddle'], ['Flash', 'Suhalla Desert, 2nd screen: Reveal, then hop the pillar; fight it'],
        ['Torch', 'Lalivero rooftop, by the shop ladder and town wall']],
      Jupiter: [['Gust', 'Bilibin, secret warehouse under town: Move the statue'], ['Breeze', 'Tret Tree, branch maze: fight it'],
        ['Zephyr', 'Fuchin Falls Cave: fight it'], ['Smog', 'Lamakan Desert, 2nd screen, hidden (Reveal)'],
        ['Kite', 'Vale Cave (optional): chase it, then Halt'], ['Squall', 'Altmiller Cave, rolling stone puzzle: fight it'],
        ['Luff', 'Babi Lighthouse, isolated platform: fight it']]
    },
    summons: BASE_SUMMONS,
    psy: [
      ['Catch Beads', 'Catch', 'After Sol Sanctum', { i: 0xCF }], ['Orb of Force', 'Force', 'Fuchin Falls Cave', { i: 0xC8 }],
      ['Douse Drop', 'Douse', 'Mogall Forest (Killer Ape)', { i: 0xC9 }], ['Frost Jewel', 'Frost', 'Altin Peak', { i: 0xCA }],
      ['Lifting Gem', 'Lift', 'Altin Peak (Hydros Statue)', { i: 0xCB }], ['Reveal', 'Ivan learns it', 'Lama Temple', { p: 0x90 }],
      ['Halt Gem', 'Halt', 'Vale Cave (needs Lift)', { i: 0xCC }], ['Cloak Ball', 'Cloak', 'Tolbi, from Babi after Colosso', { i: 0xCD }],
      ['Carry Stone', 'Carry', 'Late in the game', { i: 0xCE }]
    ],
    places: [
      ['Vale and Sol Sanctum', 'Three years after the storm, Isaac and Garet follow Kraden into Sol Sanctum. The Elemental Stars are stolen and Jenna is taken.', ['Catch Beads', 'Flint (on leaving Vale)'], 'Mystery Man and Woman (you are meant to lose)'],
      ['Vault', 'Ivan joins at the mayor\'s house. Thieves are about.', ['Ivan joins', 'Sap in Vault Cave (optional)'], 'Bandit'],
      ['Goma Cave', 'Ivan rejoins with Whirlwind.', ['Forge'], ''],
      ['Bilibin', 'Lord McCoy is worried about Kolima. The town hides a warehouse.', ['Gust'], ''],
      ['Kolima Forest and Tret Tree', 'The villagers are trees. Climb into Tret to lift the curse.', ['Breeze', 'Granite', 'Healing Ring'], 'Tret'],
      ['Imil', 'Mia heals the sick. Get the Empty Bottle before you leave.', ['Empty Bottle', 'Fever (Imil Falls Cave)'], ''],
      ['Mercury Lighthouse', 'Climb with Mia; the lighthouse is lit behind you.', ['Mia joins with Fizz', 'Sleet'], 'Saturos'],
      ['Fuchin Temple and Falls Cave', 'Master Hama\'s temple. The falls cave holds the Orb of Force.', ['Orb of Force', 'Zephyr'], ''],
      ['Mogall Forest', 'A maze of logs and monkeys. Leaving the forest resets it.', ['Douse Drop', 'Quartz'], 'Killer Ape'],
      ['Xian', 'A martial-arts town; Mist hides here.', ['Mist'], ''],
      ['Altin Peak', 'Old mines and Living Statues.', ['Frost Jewel', 'Lifting Gem', 'Spritz'], 'Hydros Statue'],
      ['Lama Temple', 'Hama teaches Ivan Reveal.', ['Reveal'], ''],
      ['Lamakan Desert', 'Keep moving from oasis to oasis: the heat drains HP.', ['Smog', 'Vulcan Axe'], 'Manticore'],
      ['Kalay', 'Hammet\'s home town. Vale Cave and the Halt Gem are now in reach.', ['Halt Gem', 'Scorch (Kalay Tunnel)', 'Ground (Kalay Docks)'], ''],
      ['Ship to Tolbi', 'The ship stalls at sea.', [], 'Kraken'],
      ['Tolbi and Colosso', 'Babi\'s city. Ivan enters Colosso.', ['Cloak Ball', 'Ember'], ''],
      ['Altmiller Cave (optional)', 'Optional cave west of Tolbi.', ['Squall'], ''],
      ['Lunpa Fortress', 'Sneak in with Cloak to find Hammet.', ['Tonic'], 'Toadonpa'],
      ['Suhalla Gate and Desert', 'The desert storm and its lizards.', ['Dew', 'Flash'], 'Storm Lizard, Tempest Lizard'],
      ['Lalivero and Babi Lighthouse', 'Babi\'s lighthouse and the tunnel to Venus Lighthouse.', ['Torch', 'Luff'], ''],
      ['Venus Lighthouse', 'The last climb. Past the sliding floor there is no way back.', ['Carry Stone'], 'Saturos and Menardi, Fusion Dragon'],
      ['Crossbone Isle (optional)', 'A long optional dungeon off the coast.', ['Bane'], 'Deadbeard']
    ],
    bosses: [
      ['Bandit', 'Vault', 'Fights with two Thieves: clear them first.'],
      ['Tret', 'Kolima Forest', 'Heal often and keep everyone up.'],
      ['Saturos', 'Mercury Lighthouse', 'A Mars Adept. Mia regains PP each turn here, so keep healing and use Mercury attacks.'],
      ['Killer Ape', 'Mogall Forest', 'Hits hard. Keep HP high.'],
      ['Hydros Statue', 'Altin Peak', 'Gives the Lifting Gem.'],
      ['Manticore', 'Lamakan Desert', 'Acts twice a turn.'],
      ['Kraken', 'Ship to Tolbi', 'Acts twice a turn.'],
      ['Toadonpa', 'Lunpa Fortress', 'Regenerates 80 HP a turn: hit hard with summons.'],
      ['Storm Lizard', 'Suhalla Desert', 'Acts twice a turn. You can outrun it.'],
      ['Tempest Lizard', 'Suhalla Desert', 'Acts twice a turn.'],
      ['Saturos and Menardi', 'Venus Lighthouse', 'Isaac regains PP each turn. Take one down at a time.'],
      ['Fusion Dragon', 'Venus Lighthouse', 'Acts twice a turn. Save Djinn for big summons.'],
      ['Deadbeard (optional)', 'Crossbone Isle', 'Acts twice a turn. Come back strong.']
    ],
    missables: [
      'Get the Empty Bottle in Imil before Mercury Lighthouse: it holds Hermes\' Water later.',
      'Ring the bell in Vault before Vault Cave, or Sap will not be at the end.',
      'Put the Dragon\'s Eye into the dragon statue at Fuchin Falls, or it stays stuck in your bag.',
      'Leaving Mogall Forest resets its log puzzle.',
      'The sliding floor in Venus Lighthouse is a point of no return: finish everything first.',
      'Save the Clear Data at the end to a separate slot: The Lost Age can take it over by password.'
    ],
    tips: [
      'Set Djinn to change a character\'s class; keep them on standby to call summons.',
      'Many Djinn hide on the world map as random battles: wander near the spots given on the DJINN page.',
      'The password at the end carries your levels, items and Djinn into The Lost Age.'
    ]
  };

  // Golden Sun's Djinn as The Lost Age lists them: Isaac's party brings them.
  function GS1D(el) { return GS1.djinn[el].map(function (d) { return [d[0], 'Golden Sun Djinni: comes with Isaac\'s party (by password, or a fresh set at Contigo)']; }); }

  // ------------------------------------------------------------------ Golden Sun: The Lost Age (GBA, 2003)
  var TLA = {
    title: 'Golden Sun: The Lost Age', short: 'TLA', system: 'GBA', playable: true, checked: false,
    // As Golden Sun's, 0x20 further on. Characters: Isaac, Garet, Ivan, Mia, Felix, Jenna, Sheba, Piers.
    live: { sys: 'gba', flags: 0x8040, chars: 0x8520, map: 0x8420, foes: 0x388C8, summons: 0x824C, tablets: 16 },
    // In memory each element's Golden Sun Djinn come first (0-6), then The Lost Age's (7-17); here they are listed after.
    djinnBit: function (e, i) { return i < 11 ? i + 7 : i - 11; },
    party: [
      ['Felix', 'Venus', 'Indra', 4], ['Jenna', 'Mars', 'Start', 5], ['Sheba', 'Jupiter', 'Indra', 6], ['Piers', 'Mercury', 'Kibombo', 7],
      ['Isaac', 'Venus', 'Contigo (reunion)', 0], ['Garet', 'Mars', 'Contigo (reunion)', 1], ['Ivan', 'Jupiter', 'Contigo (reunion)', 2], ['Mia', 'Mercury', 'Contigo (reunion)', 3]
    ],
    djinn: {
      Venus: [['Echo', 'Given on first leaving Daila'], ['Iron', 'Indra forest west of Madra, world map: fight it'],
        ['Steel', 'Gabomba Statue, drop through the pink gear: fight it'], ['Mud', 'Gabomba Catacombs, hidden Cyclone portal: fight it'],
        ['Flower', 'Taopo Swamp (optional): fight it'], ['Meld', 'Islet Cave (optional, hidden), early part: fight it'],
        ['Petra', 'Hesperia north-east forest, world map: fight it'], ['Salt', 'Contigo, bare grass spot (Scoop)'],
        ['Geode', 'Atteka Inlet, lower left (Lift, Cyclone)'], ['Mold', 'Prox, upper screen, snow mound (Scoop)'],
        ['Crystal', 'Yampi Desert Cave (optional): fight it']].concat(GS1D('Venus')),
      Mercury: [['Fog', 'Kandorean Temple, rope with Lash: fight it'], ['Sour', 'Osenia world map, north-east of Mikasalla: fight it'],
        ['Spring', 'Comes with Piers, Kibombo'], ['Shade', 'Comes with Piers, Kibombo'],
        ['Chill', 'Lower Gondowan world map, south of Naribwe: fight it'], ['Steam', 'Aqua Rock, Parch the water source: fight it'],
        ['Rime', 'Lemuria: Cyclone and Tremor on the statue'], ['Gel', 'Kalt Island, around the ice pillar with Lash'],
        ['Eddy', 'Shaman Village Cave, boulder puzzle: fight it'], ['Balm', 'Mars Lighthouse, ice floor room: fight it'],
        ['Serac', 'Islet Cave, later halls (Teleport): fight it']].concat(GS1D('Mercury')),
      Mars: [['Cannon', 'Dehkan Plateau: chase it, then Pound the pillar; fight it'], ['Spark', 'Mikasalla, upper screen: Scoop, then the cave below'],
        ['Kindle', 'Gondowan Cliffs, south-east of the tightrope: fight it'], ['Char', 'Madra: show the Healing Fungus to the old couple'],
        ['Coal', 'Izumo: show the Dancing Idol to Uzume (after Gaia Rock)'], ['Reflux', 'Tundaria Tower, sliding ice room: fight it'],
        ['Core', 'Atteka, west of Contigo, world map: fight it'], ['Tinder', 'Hesperia Settlement, far west (crate and ladders)'],
        ['Shine', 'Contigo, hollow stump (needs the Orb of Force from Golden Sun)'], ['Fury', 'Magma Rock 2F, lava lowered: fight it'],
        ['Fugue', 'Mars Lighthouse, after the Flame Dragons: fight it']].concat(GS1D('Mars')),
      Jupiter: [['Breath', 'Shrine of the Sea God: chase and trap it; fight it'], ['Blitz', 'Yampi Desert: Pound the pillars; fight it'],
        ['Ether', 'Garoh, with Maha after Reveal'], ['Waft', 'Kibombo Mountains after Gabomba (Frost, Growth): fight it'],
        ['Haze', 'Apojii Islands, far right ledge (Sand, Whirlwind)'], ['Wheeze', 'Tundaria world map, south-west of the tower: fight it'],
        ['Aroma', 'Shaman Village, after Trial Road'], ['Whorl', 'Jupiter Lighthouse, right tower puzzle: fight it'],
        ['Gasp', 'Trial Road, hidden area (Hover, Lift): fight it'], ['Lull', 'Loho rooftop, after the Magma Ball goes in the cannon'],
        ['Gale', 'Treasure Isle (optional), deep part: fight it']].concat(GS1D('Jupiter'))
    },
    summons: BASE_SUMMONS.concat([
      ['Zagan', [1, 0, 1, 0], 'Tablet: Indra Cavern'], ['Megaera', [0, 0, 1, 1], 'Tablet: Osenia Cavern (Scoop)'],
      ['Flora', [1, 0, 0, 2], 'Tablet'], ['Moloch', [0, 2, 0, 1], 'Tablet'], ['Ulysses', [0, 2, 2, 0], 'Tablet'],
      ['Haures', [3, 0, 2, 0], 'Tablet'], ['Eclipse', [0, 2, 0, 3], 'Tablet'], ['Coatlicue', [0, 3, 0, 3], 'Tablet: a healing summon'],
      ['Daedalus', [3, 0, 4, 0], 'Tablet: beat Valukar, Yampi Desert Cave'], ['Azul', [3, 4, 0, 0], 'Tablet: beat the Star Magician, Treasure Isle'],
      ['Catastrophe', [0, 0, 3, 5], 'Tablet: beat the Sentinel, Islet Cave'], ['Charon', [8, 0, 0, 2], 'Tablet'],
      ['Iris', [0, 4, 9, 0], 'Tablet: beat Dullahan, Anemos Inner Sanctum']
    ]),
    psy: [
      ['Lash Pebble', 'Lash', 'Kandorean Temple', { i: 0xC6 }], ['Pound Cube', 'Pound', 'Dehkan Plateau', { i: 0xC7 }],
      ['Tremor Bit', 'Tremor', 'Madra Catacombs', { i: 0xD0 }], ['Cyclone Chip', 'Cyclone', 'Madra', { i: 0xD2 }], ['Scoop Gem', 'Scoop', 'Yampi Desert', { i: 0xD1 }],
      ['Reveal', 'Sheba learns it', 'Air\'s Rock', { p: 0x90 }], ['Burst Brooch', 'Burst', 'Tundaria Tower', { i: 0xD5 }], ['Sand', 'Felix learns it', 'Gaia Rock', { p: 0x8B }],
      ['Grindstone', 'Grind', 'Lemuria', { i: 0xD6 }], ['Hover Jade', 'Hover', 'Trial Road', { i: 0xD7 }], ['Blaze', 'Jenna learns it', 'Magma Rock', { p: 0x9A }],
      ['Teleport Lapis', 'Teleport', 'Mars Lighthouse', { i: 0xD9 }]
    ],
    places: [
      ['Indra and Idejima', 'Jenna wakes by the sea; Felix, Sheba and Kraden join her.', ['Felix and Sheba join'], ''],
      ['Daila', 'A seaside town with a shrine to the sea god.', ['Echo (on leaving)'], ''],
      ['Kandorean Temple', 'Master Poi\'s training ground. The Lash Pebble is inside.', ['Lash Pebble', 'Fog'], 'Chestbeaters'],
      ['Shrine of the Sea God', 'The cave by Daila, opened with Lash.', ['Breath'], ''],
      ['Dehkan Plateau', 'A Mars Djinni leads you around the plateau.', ['Pound Cube', 'Cannon'], ''],
      ['Indra Cavern', 'Pound and Lash lead to a tablet.', ['Zagan tablet'], ''],
      ['Madra', 'Piers sits in Madra\'s jail. The catacombs lie below.', ['Tremor Bit', 'Cyclone Chip', 'Char'], ''],
      ['Osenia Cliffs and Mikasalla', 'Head east across Osenia.', ['Spark', 'Megaera tablet (Osenia Cavern)'], ''],
      ['Yampi Desert', 'A sandy maze toward Alhafra.', ['Scoop Gem', 'Blitz'], 'King Scorpion'],
      ['Alhafra', 'Briggs and his pirates.', [], 'Briggs'],
      ['Air\'s Rock', 'A very long Jupiter dungeon; Sheba learns Reveal at its end.', ['Reveal'], ''],
      ['Garoh', 'A village with a secret.', ['Ether'], ''],
      ['Gondowan Cliffs and Naribwe', 'South along the cliffs to the town of fortune tellers.', ['Kindle'], ''],
      ['Kibombo and Gabomba Statue', 'Piers joins. The Black Crystal is inside the Gabomba Statue.', ['Piers joins with Spring and Shade', 'Steel', 'Black Crystal'], ''],
      ['Lemurian Ship', 'Put the Black Crystal in the ship and set sail.', [], 'Aqua Hydra'],
      ['Champa', 'Piers\' ship heads west. The Trident is forged here.', ['A Trident prong'], 'Avimander'],
      ['Aqua Rock', 'Water puzzles and Parch.', ['Steam'], ''],
      ['Izumo and Gaia Rock', 'A serpent troubles Izumo. Felix learns Sand.', ['Sand', 'Coal (Izumo)'], 'Serpent'],
      ['Tundaria Tower and Kalt Island', 'Ice towers in the south.', ['Burst Brooch', 'Reflux', 'Gel'], ''],
      ['Ankohl Ruins', 'Ruins in the far south-west.', ['A Trident prong'], ''],
      ['Sea of Time', 'Poseidon guards the way to Lemuria: you need the Trident.', [], 'Poseidon'],
      ['Lemuria', 'The lost city, and its king.', ['Grindstone', 'Rime'], ''],
      ['Shaman Village and Trial Road', 'Moapa\'s village and the trial for the Hover Jade.', ['Hover Jade', 'Aroma', 'Gasp'], 'Moapa'],
      ['Contigo and Jupiter Lighthouse', 'Isaac\'s party is waiting. Light the third lighthouse.', ['Isaac, Garet, Ivan and Mia join', 'Whorl'], 'Karst and Agatio'],
      ['Prox and Magma Rock', 'The northern home of Saturos and Menardi. Jenna learns Blaze.', ['Blaze', 'Fury', 'Mold'], ''],
      ['Mars Lighthouse', 'The last lighthouse.', ['Teleport Lapis', 'Balm', 'Fugue'], 'Flame Dragons, Doom Dragon'],
      ['Optional dungeons', 'Yampi Desert Cave, Treasure Isle, Islet Cave and Anemos Inner Sanctum hold the best summons.', ['Daedalus', 'Azul', 'Catastrophe', 'Iris'], 'Valukar, Star Magician, Sentinel, Dullahan']
    ],
    bosses: [
      ['Chestbeaters', 'Kandorean Temple', 'Three at once: hit all of them with spread Psynergy.'],
      ['King Scorpion', 'Yampi Desert', 'Keep HP high.'],
      ['Briggs', 'Alhafra', 'Calls Sea Fighters to help.'],
      ['Aqua Hydra', 'Lemurian Ship', 'Keep HP high and use Djinn early.'],
      ['Serpent', 'Gaia Rock', 'Weaker the less light there is: darken the room first (the wiki gives regeneration from 2430 down to 30 HP a turn).'],
      ['Avimander', 'Champa', 'Acts twice a turn.'],
      ['Poseidon', 'Sea of Time', 'Cannot be hurt until the Trident is used. Acts twice a turn.'],
      ['Moapa', 'Trial Road', 'Fights with two Knights.'],
      ['Karst and Agatio', 'Jupiter Lighthouse', 'Isaac\'s party joins the fight over time.'],
      ['Flame Dragons', 'Mars Lighthouse', 'Two at once. One drops a Psy Crystal.'],
      ['Doom Dragon', 'Mars Lighthouse', 'The final boss: its moves and stats change as it falls.'],
      ['Star Magician (optional)', 'Treasure Isle', 'Acts twice a turn. Wins the Azul tablet.'],
      ['Sentinel (optional)', 'Islet Cave', 'Three actions a turn, regenerates, immune to Psynergy. Wins Catastrophe.'],
      ['Valukar (optional)', 'Yampi Desert Cave', 'Acts twice and can use your standby Djinn. Wins Daedalus.'],
      ['Dullahan (optional)', 'Anemos Inner Sanctum', 'The hardest fight in the game. Wins Iris.']
    ],
    missables: [
      'The Cookie on the crate at East Indra Shore is gone once the Lemurian Ship is cleared.',
      'Enter Golden Sun passwords before the reunion at Contigo: without them only 65 of the 72 Djinn can be had, and the Anemos Inner Sanctum stays shut.',
      'Shine needs the Orb of Force from a Golden Sun password.'
    ],
    tips: [
      'Air\'s Rock is long: bring Elixirs and Psy restoring items.',
      'Summon tablets add new summons that mix elements: their cost shows on the DJINN page.',
      'Lash, Pound, Scoop and Cyclone open most hidden spots: revisit early towns once you have them.'
    ]
  };

  // ------------------------------------------------------------------ Golden Sun: Dark Dawn (DS, 2010)
  var DD = {
    title: 'Golden Sun: Dark Dawn', short: 'DD', system: 'DS', playable: true, checked: false,
    // Main RAM 0x02000000 is offset 0. Characters 0x15C bytes apart: Matthew, Karis, Tyrell, Rief, Amiti, Sveta, Eoleo, Himi.
    live: { sys: 'nds', chars: 0x7B16C, party: 0x7A0F4 },
    // Each character keeps a list of Djinn numbers: element * 32 + the place in these lists (the game's own order).
    ids: {
      Venus: ['Flint', 'Steel', 'Geode', 'Chain', 'Magnet', 'Pewter', 'Gears', 'Furrow', 'Bark', 'Chasm', 'Flower', 'Garland', 'Ivy', 'Vine', 'Brick', 'Buckle', 'Clover', 'Hemlock'],
      Mercury: ['Sleet', 'Mist', 'Chill', 'Serac', 'Pincer', 'Claw', 'Spout', 'Geyser', 'Shell', 'Teardrop', 'Spring', 'Surge', 'Coral', 'Mellow', 'Rime', 'Foam', 'Torrent', 'Dewdrop'],
      Mars: ['Fever', 'Fury', 'Sizzle', 'Glare', 'Wrath', 'Lava', 'Pepper', 'Chili', 'Tinder', 'Glow', 'Cinder', 'Flare', 'Forge', 'Stoke', 'Brand', 'Reflux', 'Fugue', 'Aurora'],
      Jupiter: ['Gust', 'Waft', 'Bolt', 'Puff', 'Vortex', 'Sirocco', 'Simoom', 'Swift', 'Haze', 'Jolt', 'Breath', 'Lull', 'Doldrum', 'Ether', 'Wisp', 'Fleet', 'Breeze', 'Kite']
    },
    djinnBit: function (e, i) { return DD.ids[ELEMENTS[e]].indexOf(DD.djinn[ELEMENTS[e]][i][0]); },
    party: [
      ['Matthew', 'Venus', 'Start', 0], ['Karis', 'Jupiter', 'Lookout Cabin', 1], ['Tyrell', 'Mars', 'Patcher\'s Place', 2],
      ['Rief', 'Mercury', 'Konpa Ruins', 3], ['Amiti', 'Mercury', 'Ayuthay', 4], ['Sveta', 'Jupiter', 'Teppe Ruins (for a while), then Belinsk Ruins', 5],
      ['Eoleo', 'Mars', 'Belinsk', 6], ['Himi', 'Venus', 'Yamata', 7]
    ],
    djinn: {
      Venus: [['Flint', 'Given on first leaving Goma Plateau'], ['Flower', 'Konpa Gate flower field: Whirlwind the flower'],
        ['Bark', 'Passaj Mountain Climb, inside cave'], ['Steel', 'Kaocho: palace stairs, Grip the left flagpole'],
        ['Brick', 'Harapa west building, hidden (Cold Snap, Growth)'], ['Vine', 'Teppe Ruins'],
        ['Gears', 'Morgal north-west, world map: fight it'], ['Furrow', 'Island east of Teppe Ruins, world map: fight it'],
        ['Garland', 'Kolima Village, Dream Tree branch maze (after Sludge)'], ['Pewter', 'End of Kolima Forest'],
        ['Chasm', 'Belinsk Ruins: Crush the pillars'], ['Chain', 'Warrior\'s Hill, after the towers rise'],
        ['Buckle', 'Comes with Himi, Yamata'], ['Clover', 'Comes with Himi, Yamata'], ['Magnet', 'Comes with Himi, Yamata'],
        ['Geode', 'Comes with Himi, Yamata'], ['Ivy', 'Passaj, after the Grave Eclipse (Old Rag quest)'], ['Hemlock', 'Yamata Ruins']],
      Mercury: [['Chill', 'Carver\'s Camp: Growth on the plant below the broken bridge'], ['Sleet', 'Comes with Rief, Konpa Cave'],
        ['Surge', 'Barai Temple, Fireball puzzle'], ['Mist', 'Comes with Amiti, Ayuthay'], ['Mellow', 'Comes with Amiti, Ayuthay'],
        ['Claw', 'Comes with Amiti, Ayuthay'], ['Serac', 'Harapa Ruins'], ['Dewdrop', 'Teppe Ruins, icy outside (give the fisherman a Trusty Staff from Te Rya)'],
        ['Torrent', 'Belinsk, upper right port'], ['Coral', 'Port Rago, underground when the water is low'], ['Spout', 'Belinsk Ruins, early part'],
        ['Teardrop', 'Behind the waterfall at Kolima Junction'], ['Pincer', 'Belinsk house: talk to the old couple, freeze the kitchen puddle'],
        ['Spring', 'Harun Village, small cave'], ['Foam', 'Dark forest south-west of Tonfon, world map: fight it'],
        ['Rime', 'Iceberg Outpost'], ['Geyser', 'Snowdrift Shrine'], ['Shell', 'Gaia Falls Islet (Grip)']],
      Mars: [['Forge', 'Patcher\'s Place: Growth and earth pillars'], ['Fever', 'Dirt road south to Konpa Gate, world map: fight it'],
        ['Cinder', 'Harapa: sanctum roof, then the screen north of town'], ['Lava', 'Kaocho, after Ku-Tsung and Ku-Embra (Kaocho Dumpling quest)'],
        ['Brand', 'Passaj Mountain Climb, top screen'], ['Fury', 'Te Rya: light the torch with Fireball to move the sheep'], ['Glare', 'Phantasmal Bog'],
        ['Reflux', 'Comes with Eoleo, Belinsk'], ['Wrath', 'Comes with Eoleo, Belinsk'], ['Chili', 'Comes with Eoleo, Belinsk'],
        ['Glow', 'Comes with Eoleo, Belinsk'], ['Stoke', 'Comes with Eoleo, Belinsk'], ['Pepper', 'Comes with Himi, Yamata'],
        ['Tinder', 'Tonfon: crate, and Slap the sleeping man'], ['Fugue', 'Champa Camp: Slap it out of a tree'],
        ['Sizzle', 'Nihan, below the mountain near Yamata, world map: fight it'], ['Flare', 'Burning Island Cave'], ['Aurora', 'Apollo Sanctum']],
      Jupiter: [['Gust', 'Goma Highlands Road, raised part (from Carver\'s Camp)'], ['Jolt', 'Konpa Ruins roof (Grip)'],
        ['Ether', 'Forest west of Kaocho, world map: fight it'], ['Breath', 'Outside Ayuthay: raft from the lower right while the water is low'],
        ['Vortex', 'Ouroboros'], ['Doldrum', 'Craggy Peak'], ['Sirocco', 'Border Town, small wooden building (Grip from the stone gate)'],
        ['Wisp', 'Cistern between Saha and Kolima Village, after Sludge (Move, Crush)'], ['Puff', 'Talon Peak, after the Mountain Roc (Crush)'],
        ['Fleet', 'Comes with Sveta, Belinsk Ruins'], ['Waft', 'Comes with Sveta, Belinsk Ruins'], ['Bolt', 'Comes with Sveta, Belinsk Ruins'],
        ['Breeze', 'Comes with Sveta, Belinsk Ruins'], ['Haze', 'Comes with Sveta, Belinsk Ruins'],
        ['Kite', 'Yamata north-west: move the earth pillar, Crush the cracked spot'], ['Lull', 'First screen of Otka Island'],
        ['Swift', 'Comes with Himi, Yamata'], ['Simoom', 'Largest sandy island south-east of the main continent, world map: fight it']]
    },
    summons: BASE_SUMMONS.map(function (s) { return [s[0], null, 'Djinn on standby']; }).concat([
      ['Zagan', null, 'Tablet: Carver\'s Lumberyard'], ['Megaera', null, 'Tablet: Konpa Shrine (Douse the fire)'],
      ['Flora', null, 'Tablet: Passaj Mountain Climb 4F (Cold Snap, Fireball)'], ['Eclipse', null, 'Tablet: Belinsk tower'],
      ['Crystallux', [3, 2, 0, 0], 'Tablet: Belinsk opera house']
    ]),
    summonNote: 'Costs in Dark Dawn are not written up yet, except Crystallux. More tablets are spread across the second half of the game.',
    psy: [
      ['Gate Card', 'Opens the way on', 'Psynergy Training Grounds (Dim Dragon)', { i: 0xF3 }], ['Grip Crystal', 'Grip', 'Konpa Ruins', { i: 0x111 }],
      ['Sand Prince', 'Arid Heat', 'Alchemy Well (Sand Prince)', { i: 0x112 }], ['Ice Queen', 'Cold Snap', 'Harapa Ruins (Ice Queen)', { i: 0x114 }],
      ['Crush Tusk', 'Crush', 'Kolima', { i: 0x115 }], ['Slap Glove', 'Slap', 'Kolima Forest'], ['Roc Feather', 'Roc Feather', 'Talon Peak (Mountain Roc)', { i: 0xFF }]
    ],
    places: [
      ['Lookout Cabin and Goma Plateau', 'Matthew, Karis and Tyrell set out; Isaac and Garet guide them through Tanglewood.', ['Karis joins'], 'Tangle Bloom'],
      ['Patcher\'s Place', 'Tyrell joins as you leave the cabin.', ['Tyrell joins', 'Flint', 'Forge'], ''],
      ['Psynergy Training Grounds', 'Learn the ropes, then win the Gate Card.', ['Gate Card'], 'Dim Dragon'],
      ['Goma Highlands Road and Carver\'s Camp', 'On toward Konpa.', ['Chill', 'Gust', 'Zagan tablet (Carver\'s Lumberyard)'], ''],
      ['Konpa Ruins', 'The ruins hold the Grip Crystal. Leaving by the south cave is the first point of no return.', ['Grip Crystal', 'Jolt', 'Rief joins with Sleet'], 'Stealthy Scouts'],
      ['Konpa Shrine and Harapa', 'Douse the shrine fire; Harapa\'s sanctum.', ['Megaera tablet', 'Cinder'], ''],
      ['Passaj', 'Baghi gives you the Tree Flute. The Cloud Platform is the second point of no return.', ['Tree Flute'], ''],
      ['Ayuthay and the Alchemy Well', 'The Sand Prince waits in the well. Amiti joins as you leave the palace.', ['Sand Prince (Arid Heat)', 'Amiti joins with Mist, Mellow and Claw', 'Breath'], 'Sand Prince, Ku-Tsung and Ku-Embra'],
      ['Barai Temple and Kaocho', 'A temple of fire puzzles, then the city of Kaocho.', ['Surge', 'Steel', 'Sol Mask'], ''],
      ['Harapa Ruins', 'Ice and the Ice Queen.', ['Ice Queen (Cold Snap)', 'Serac'], 'Ice Queen'],
      ['Passaj Mountain Climb', 'Climb with Cold Snap and Fireball.', ['Flora tablet', 'Bark', 'Brand'], ''],
      ['Craggy Peak and Teppe Ruins', 'Sveta joins for a while in Morgal, then leaves with her Djinn and items.', ['Doldrum', 'Vine'], ''],
      ['Kolima and the Phantasmal Bog', 'Kolima Village and the bog beneath the Dream Tree.', ['Crush Tusk', 'Glare', 'Garland'], 'Sludge'],
      ['Kolima Forest', 'Through the forest.', ['Slap Glove', 'Pewter'], ''],
      ['Talon Peak', 'The Mountain Roc\'s nest.', ['Roc Feather', 'Puff'], 'Mountain Roc'],
      ['Belinsk and Belinsk Ruins', 'Sveta rejoins for good; Eoleo joins at the port.', ['Sveta joins', 'Eoleo joins', 'Chasm', 'Eclipse and Crystallux tablets'], 'Blados and Chalis'],
      ['The Grave Eclipse', 'Darkness covers the land. Head east by sea.', ['Ivy (Passaj)'], ''],
      ['Harun, Tonfon and Yamata', 'Across the sea to the eastern lands. Himi joins in Yamata.', ['Himi joins', 'Tinder', 'Kite'], ''],
      ['Iceberg Outpost and Snowdrift Shrine', 'The frozen north.', ['Rime', 'Geyser'], ''],
      ['Champa Camp and Burning Island', 'The far south.', ['Fugue', 'Flare'], ''],
      ['Yamata Ruins', 'Ruins on Nihan.', ['Hemlock'], ''],
      ['Apollo Sanctum', 'The last dungeon.', ['Aurora'], 'Blados and Chalis, then the final boss']
    ],
    bosses: [
      ['Tangle Bloom', 'Abandoned Mine', 'Isaac and Garet fight beside you.'],
      ['Dim Dragon', 'Psynergy Training Grounds', 'Beat it again as Dim Dragon Plus for the second chest.'],
      ['Stealthy Scouts', 'Konpa Cave', 'Three at once.'],
      ['Sand Prince', 'Alchemy Well', 'Gives the Sand Prince (Arid Heat).'],
      ['Ku-Tsung and Ku-Embra', 'Ayuthay', 'Two at once.'],
      ['Ice Queen', 'Harapa Ruins', 'Gives the Ice Queen (Cold Snap).'],
      ['Sludge', 'Phantasmal Bog', 'Keep HP high.'],
      ['Mountain Roc', 'Talon Peak', 'Recovers 60 HP a turn, 150 in its stone form: hit hard.'],
      ['Blados and Chalis', 'Belinsk Ruins', 'Two at once.'],
      ['Blados and Chalis', 'Apollo Sanctum', 'The rematch near the end.']
    ],
    missables: [
      'Leaving Konpa Ruins by the south cave is the first point of no return: get everything before.',
      'The Passaj Cloud Platform is the second point of no return.',
      'Sveta leaves after Teppe Ruins and takes her Djinn and items with her: don\'t give her anything you need.',
      'The Training Grounds\' second chest (Water of Life) only opens after beating Dim Dragon Plus.'
    ],
    tips: [
      'Many Djinn come with the characters who join: Amiti, Eoleo, Sveta and Himi each bring several.',
      'Psynergy Vortexes on the world map refill PP when you walk into them.',
      'The Encyclopedia in the menu keeps track of what you have seen.'
    ]
  };

  return { ELEMENTS: ELEMENTS, GAMES: { 1: GS1, 2: TLA, 3: DD } };
})();

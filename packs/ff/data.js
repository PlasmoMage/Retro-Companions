// FF Companion pack: game data for the Final Fantasy games on NES, SNES, GBA, PS1 and DS. GPL-3.0-or-later.
// Facts here are general game knowledge written by hand; nothing is copied from the ROMs. None of it has been checked in play
// yet (checked: false), and no work-RAM addresses are used until they are checked with tests/probe.c: see packs/ff/RAM.md.
//
// Each game: { title, short, system, checked, parts: [part, ...] }. Most games have one part; Dawn of Souls has two
// (Final Fantasy I and II on one cartridge). A part:
//   party:     [[name, note], ...]                      who joins (or the classes/jobs you pick); ticked on PARTY
//   collect:   [{ name, note, items: [...] }, ...]      other checklists on PARTY (key items, summons, crystals ...)
//   places:    [[place, what happens, [things there], boss], ...]   the story path, in order, on MAP
//   bosses:    [[boss, where, how to win], ...]         HELP, hidden until asked for
//   missables: [...]                                    HELP
//   tips:      [...]                                    HELP
var FF = (function () {
  'use strict';

  // A deep copy of o with whole words renamed: the SNES and GBA releases of the same game use different names.
  function renamed(o, names) {
    var keys = Object.keys(names).sort(function (a, b) { return b.length - a.length; });
    var re = new RegExp('(^|[^A-Za-z])(' + keys.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')(?![A-Za-z])', 'g');
    return JSON.parse(JSON.stringify(o), function (k, v) {
      return typeof v === 'string' ? v.replace(re, function (m, pre, w) { return pre + names[w]; }) : v;
    });
  }

  // ------------------------------------------------------------------ Final Fantasy IV (written with the GBA names)
  var FF4 = {
    party: [
      ['Cecil', 'Dark Knight, later a Paladin'], ['Kain', 'Dragoon'], ['Rydia', 'Summoner'], ['Tellah', 'Sage'],
      ['Edward', 'Bard'], ['Rosa', 'White Mage'], ['Yang', 'Monk'], ['Palom', 'Black Mage'], ['Porom', 'White Mage'],
      ['Cid', 'Engineer'], ['Edge', 'Ninja'], ['FuSoYa', 'Lunarian']
    ],
    collect: [
      { name: 'Summons', note: 'Rydia\'s summons. Asura and Leviathan wait in the Land of Summons, Bahamut on the moon, Odin under Baron Castle.',
        items: ['Chocobo', 'Shiva', 'Ramuh', 'Ifrit', 'Titan', 'Mist Dragon', 'Sylph', 'Odin', 'Leviathan', 'Asura', 'Bahamut'] },
      { name: 'Key items',
        items: ['Sand Ruby', 'Baron Key', 'Twin Harp', 'Earth Crystal', 'Magma Key', 'Luca Key', 'Rat Tail', 'Adamantite', 'Pink Tail', 'Pan', 'Spoon', 'Legend Sword'] },
      { name: 'Ships', items: ['Hovercraft', 'Enterprise', 'Falcon', 'Lunar Whale'] }
    ],
    places: [
      ['Baron Castle', 'Cecil returns from Mysidia and questions the king. He and Kain are sent to the Valley of Mist.', [], ''],
      ['Mist Cave and Mist', 'The ring burns the village of Mist. Rydia joins after a fight with Cecil.', ['Rydia joins'], 'Mist Dragon'],
      ['Kaipo', 'Rosa lies ill with desert fever: a Sand Ruby will cure her.', [], ''],
      ['Underground Waterway', 'Tellah joins on the way to Damcyan.', ['Tellah joins'], 'Octomammoth'],
      ['Damcyan', 'The Red Wings bomb the castle. Edward joins.', ['Edward joins', 'Hovercraft'], ''],
      ['Antlion\'s Den', 'The Sand Ruby is in the Antlion\'s nest.', ['Sand Ruby'], 'Antlion'],
      ['Mount Hobs', 'Yang joins at the top.', ['Yang joins'], 'Mom Bomb'],
      ['Fabul', 'Defend the castle. Kain turns on Cecil and Golbez takes the Wind Crystal.', [], 'Kain'],
      ['Mysidia', 'Palom and Porom join for the climb of Mount Ordeals.', ['Palom and Porom join'], ''],
      ['Mount Ordeals', 'Cecil faces his past and becomes a Paladin. Tellah remembers Meteor.', ['Cecil becomes a Paladin'], 'Milon, Milon Z., Dark Knight'],
      ['Baron', 'Yang is found in the inn. The old waterway leads into the castle.', ['Baron Key'], 'Baigan, Cagnazzo'],
      ['Troia', 'The clerics ask for the Earth Crystal back from the Dark Elf.', [], ''],
      ['Cave of Magnetism', 'No metal gear works here. The Twin Harp breaks the Dark Elf\'s spell.', ['Twin Harp', 'Earth Crystal'], 'Dark Elf'],
      ['Tower of Zot', 'Trade the crystal for Rosa. Tellah leaves, and Kain joins.', ['Rosa rejoins', 'Kain joins'], 'Magus Sisters, Barbariccia, Golbez'],
      ['Agart', 'Drop the Magma Key into the well to open the way to the underworld.', ['Magma Key'], ''],
      ['Dwarven Castle', 'Defend the dwarves\' crystal. Rydia returns from the Land of Summons.', ['Rydia rejoins'], 'Calcabrina, Golbez'],
      ['Tower of Babil (underground)', 'Steal back the crystals. Yang stays behind.', [], 'Dr. Lugae'],
      ['Eblan Cave and Tower of Babil', 'Edge joins and climbs the upper tower with you.', ['Edge joins', 'Falcon'], 'Rubicant'],
      ['Sylph Cave', 'Wake Yang with the Pan, then take his wife\'s Spoon to Edge.', ['Pan', 'Spoon'], ''],
      ['Sealed Cave', 'The Luca Key opens it. The last dark crystal is here.', ['Luca Key'], 'Demon Wall'],
      ['Mysidia and the Lunar Whale', 'The Lunar Whale rises and flies to the moon.', ['Lunar Whale'], ''],
      ['The Moon: Crystal Palace', 'FuSoYa joins. Bahamut\'s cave is nearby.', ['FuSoYa joins', 'Bahamut'], ''],
      ['Giant of Babil', 'Climb the giant to its CPU. Golbez and Kain come back to you.', [], 'Elementals, CPU'],
      ['Lunar Subterrane', 'The way down to the moon\'s core.', ['Pink Tail (rare drop)'], 'Zemus, Zeromus']
    ],
    bosses: [
      ['Mist Dragon', 'Mist Cave', 'Don\'t attack while it is mist: wait for it to take form again.'],
      ['Octomammoth', 'Underground Waterway', 'Weak to lightning.'],
      ['Antlion', 'Antlion\'s Den', 'Counters physical hits; Rydia\'s fire and Tellah\'s spells do well.'],
      ['Mom Bomb', 'Mount Hobs', 'It explodes into smaller bombs part way through: heal after the blast. Ice works well.'],
      ['Milon Z.', 'Mount Ordeals', 'Undead: fire and healing spells hurt it.'],
      ['Dark Knight', 'Mount Ordeals', 'Do nothing but defend until the fight ends.'],
      ['Baigan', 'Baron Castle', 'The arms come back when cut off; hit the body.'],
      ['Cagnazzo', 'Baron Castle', 'Weak to lightning, above all when he pulls into his shell to heal.'],
      ['Dark Elf', 'Cave of Magnetism', 'Unbeatable until the Twin Harp plays. Take off metal gear in this cave.'],
      ['Magus Sisters', 'Tower of Zot', 'Cindy can bring her sisters back: take her down first.'],
      ['Barbariccia', 'Tower of Zot', 'Kain\'s Jump knocks her out of her whirlwind.'],
      ['Calcabrina', 'Dwarven Castle', 'The dolls come back unless they all fall close together. Hit them all at once.'],
      ['Rubicant', 'Tower of Babil', 'Weak to ice while his cloak is open; closed, it shrugs off ice.'],
      ['Demon Wall', 'Sealed Cave', 'It moves closer each turn: beat it quickly. Slow and Stop help.'],
      ['CPU', 'Giant of Babil', 'Destroy only the defense node, which heals it; break both nodes and the CPU restores them.'],
      ['Zeromus', 'Lunar Subterrane', 'Use the Crystal from the item menu when he appears, then heal often.']
    ],
    missables: [
      'People who leave take their gear with them: unequip Palom and Porom before Cagnazzo, and Tellah before the top of the Tower of Zot.'
    ],
    tips: [
      'Cecil starts over at level 1 as a Paladin: a little training at Mount Ordeals helps.',
      'Trade the Rat Tail at the Adamant Grotto for Adamantite. The smith Kokkol forges it with the Legend Sword into Excalibur.',
      'Trade the Pink Tail at the Adamant Grotto for Adamant Armor, the best armor in the game.',
      'The Land of Summons is in the underworld, reached once the Falcon can cross the lava.'
    ]
  };
  // FF4 in Final Fantasy II (SNES, USA): the names that differ
  var FF4_SNES_NAMES = {
    'Ramuh': 'Indra', 'Ifrit': 'Jinn', 'Mist Dragon': 'Mist', 'Leviathan': 'Levia', 'Octomammoth': 'Octomamm', 'Mom Bomb': 'MomBomb',
    'Barbariccia': 'Valvalis', 'Calcabrina': 'Calbrena', 'Demon Wall': 'Evil Wall', 'Troia': 'Toroia', 'Elementals': 'the Elements',
    'Cave of Magnetism': 'Magnetic Cave', 'Adamantite': 'Adamant', 'Antlion\'s Den': 'Antlion\'s Nest', 'Lunar Whale': 'Big Whale',
    'Sylph Cave': 'Sylvan Cave', 'Kokkol': 'Kokkol'
  };

  // ------------------------------------------------------------------ Final Fantasy VI (written with the SNES USA names)
  var FF6 = {
    party: [
      ['Terra', ''], ['Locke', 'Steal'], ['Edgar', 'Tools'], ['Sabin', 'Blitz'], ['Celes', 'Runic'], ['Cyan', 'SwdTech'],
      ['Shadow', 'Throw'], ['Gau', 'Rage'], ['Setzer', 'Slot'], ['Mog', 'Dance'], ['Strago', 'Lore'], ['Relm', 'Sketch'],
      ['Gogo', 'Mimic (optional)'], ['Umaro', 'optional']
    ],
    collect: [
      { name: 'Espers', note: 'Odin turns into Raiden at the Ancient Castle (you keep only one). Ragnarok is an esper or a sword: you pick.',
        items: ['Ramuh', 'Ifrit', 'Shiva', 'Siren', 'Terrato', 'Shoat', 'Maduin', 'Bismark', 'Stray', 'Palidor', 'Tritoch', 'Odin', 'Raiden',
          'Bahamut', 'Alexandr', 'Crusader', 'Ragnarok', 'Kirin', 'Zoneseek', 'Carbunkl', 'Phantom', 'Sraphim', 'Golem', 'Unicorn',
          'Fenrir', 'Starlet', 'Phoenix'] },
      { name: 'The eight dragons', note: 'World of Ruin. Beating all eight opens a reward in Kefka\'s Tower.',
        items: ['Ice Dragon (Narshe)', 'Storm Dragon (Mt. Zozo)', 'Red Dragon (Phoenix Cave)', 'Blue Dragon (Ancient Castle)',
          'Earth Dragon (Opera House)', 'Holy Dragon (Fanatics\' Tower)', 'Gold Dragon (Kefka\'s Tower)', 'Skull Dragon (Kefka\'s Tower)'] },
      { name: 'Airships', items: ['Blackjack', 'Falcon'] }
    ],
    places: [
      ['Narshe', 'The Magitek raid on the frozen esper. Terra wakes up, and Locke gets her out through the mines.', ['Tritoch (frozen, later)'], 'Whelk'],
      ['Figaro Castle', 'Edgar shelters Terra; Kefka burns the castle, and it dives into the sand.', ['Edgar joins'], ''],
      ['South Figaro cave and Mt. Kolts', 'Sabin is found on Mt. Kolts.', ['Sabin joins'], 'Vargas'],
      ['Returners\' Hideout', 'Banon asks Terra to join the Returners.', ['Banon joins (for a while)'], ''],
      ['Lethe River', 'The raft trip; the party splits three ways here. You pick the order of the three stories.', [], 'Ultros'],
      ['Locke\'s story: South Figaro', 'Locke sneaks through occupied South Figaro and frees Celes.', ['Celes joins'], 'TunnelArmr'],
      ['Sabin\'s story: Imperial Camp and Doma', 'Kefka poisons Doma\'s river. Cyan joins. Shadow travels with Sabin for a while.', ['Cyan joins', 'Shadow (for a while)'], ''],
      ['Sabin\'s story: Phantom Forest and Phantom Train', 'Cyan loses his family on the train of the dead.', [], 'Phantom Train'],
      ['Sabin\'s story: Barren Falls and the Veldt', 'Gau joins on the Veldt: feed him Dried Meat.', ['Gau joins'], ''],
      ['Sabin\'s story: Serpent Trench and Nikeah', 'Ride the trench in diving helmets back to the mainland.', [], ''],
      ['Terra\'s story: Narshe', 'Everyone meets in Narshe and defends the frozen esper.', [], 'Kefka'],
      ['Zozo', 'Terra is found in the town of thieves after she turns into an esper.', ['Ramuh', 'Kirin', 'Siren', 'Stray (magicite)'], 'Dadaluma'],
      ['Opera House', 'Celes takes the stage as Maria so Setzer will kidnap her.', ['Setzer joins', 'Blackjack'], 'Ultros'],
      ['Vector: Magitek Research Facility', 'Free the espers. Cid helps the party escape on a mine cart.', ['Shiva', 'Ifrit', 'Bismark', 'Shoat', 'Unicorn', 'Maduin'], 'Ifrit and Shiva, Number 024, Number 128'],
      ['Esper World and the Sealed Gate', 'Terra learns her past and the espers break through the gate.', [], 'Cranes (Vector)'],
      ['Imperial dinner', 'Gestahl\'s banquet: your answers decide the reward.', [], ''],
      ['Thamasa and Esper Mountain', 'Strago and Relm join. Leo and the espers meet Kefka.', ['Strago joins', 'Relm joins'], 'Ultros'],
      ['Floating Continent', 'Wait for Shadow on the way out.', [], 'Ultros and Chupon, Air Force, AtmaWeapon'],
      ['Solitary Island', 'World of Ruin: Celes wakes a year later. Care for Cid.', ['Celes'], ''],
      ['Albrook, Tzen and Mobliz', 'Sabin holds up a house in Tzen. Terra cares for the children of Mobliz.', ['Sabin rejoins', 'Terra rejoins (later)'], 'Phunbaba'],
      ['Figaro Castle (again)', 'Edgar leads thieves into the stranded castle.', ['Edgar rejoins'], 'Tentacles'],
      ['Darill\'s Tomb', 'Setzer raises the Falcon.', ['Setzer rejoins', 'Falcon'], 'Dullahan'],
      ['Doma Castle and Mt. Zozo', 'Cyan\'s nightmare, then Cyan on Mt. Zozo.', ['Cyan rejoins'], 'Wrexsoul'],
      ['Narshe (World of Ruin)', 'Mog and the yeti Umaro in the mines.', ['Mog rejoins', 'Umaro joins'], 'Tritoch'],
      ['Zone Eater', 'Let it swallow you to find Gogo.', ['Gogo joins'], ''],
      ['Phoenix Cave', 'Locke\'s search for the Phoenix.', ['Locke rejoins', 'Phoenix'], ''],
      ['Fanatics\' Tower', 'Strago goes after the Cult of Kefka.', ['Strago rejoins'], ''],
      ['Owzer\'s Mansion', 'Relm and the painting that comes alive.', ['Relm rejoins', 'Starlet'], 'Chadarnook'],
      ['Ancient Castle', 'Under the desert near Figaro; Odin\'s queen.', ['Odin', 'Raiden'], ''],
      ['Kefka\'s Tower', 'Three teams climb the tower.', [], 'Inferno, Guardian, the three statues, Kefka']
    ],
    bosses: [
      ['Whelk', 'Narshe', 'Hit the head, never the shell: the shell answers with a strong lightning attack.'],
      ['Vargas', 'Mt. Kolts', 'Sabin\'s Pummel blitz ends the fight (LEFT, RIGHT, LEFT, then A).'],
      ['TunnelArmr', 'South Figaro', 'Weak to lightning.'],
      ['Ultros', 'Lethe River, Opera House', 'Weak to fire.'],
      ['Phantom Train', 'Phantom Forest', 'It is undead: a Fenix Down thrown at it, or Sabin\'s Suplex, wins.'],
      ['Ifrit and Shiva', 'Magitek Research Facility', 'Ifrit is weak to ice, Shiva to fire.'],
      ['Number 024', 'Magitek Research Facility', 'It changes its weakness with Wall Change: check it again after each change.'],
      ['AtmaWeapon', 'Floating Continent', 'Keep life high: it ends with Flare Star.'],
      ['Wrexsoul', 'Doma Castle', 'He hides inside a party member. Knock out the one he is in.'],
      ['Kefka', 'Kefka\'s Tower', 'The last climb is four tiers before Kefka himself. Have Life 3 or Reraise ready.']
    ],
    missables: [
      'Shadow: on the Floating Continent, wait for him at the edge until the countdown is nearly out, or he is lost for good.',
      'Cid: on Solitary Island, feed him the fast fish; slow ones make him worse. The story goes on either way, but the scene differs.',
      'Odin or Raiden: upgrading Odin at the Ancient Castle\'s queen statue costs you Odin.',
      'Ragnarok: in Narshe you take it as an esper or as a sword, not both.',
      'Umaro joins only if Mog is in your party when you reach him.'
    ],
    tips: [
      'Equip an esper to learn its spells as you earn magic points; a character keeps a spell once fully learned.',
      'Locke can steal rare gear from bosses: try before each big fight.',
      'Gau learns Rages by Leaping into fights on the Veldt and coming back with the monsters he met.',
      'Strago learns Lores by seeing enemies use them on the party.',
      'Sprint Shoes double your walking speed.'
    ]
  };
  // FF6 in Final Fantasy VI Advance: the names that differ, and the GBA extras
  var FF6_GBA_NAMES = {
    'Stray': 'Cait Sith', 'Shoat': 'Catoblepas', 'Tritoch': 'Valigarmanda', 'Bismark': 'Bismarck', 'Alexandr': 'Alexander',
    'Carbunkl': 'Carbuncle', 'Sraphim': 'Seraph', 'Starlet': 'Lakshmi', 'Zoneseek': 'Zona Seeker', 'Phunbaba': 'Humbaba',
    'TunnelArmr': 'Tunnel Armor', 'Fenix Down': 'Phoenix Down', 'SwdTech': 'Bushido', 
    'AtmaWeapon': 'Ultima Buster'
  };

  // ------------------------------------------------------------------ Final Fantasy (NES) and its GBA remake in Dawn of Souls
  var FF1 = {
    party: [
      ['Fighter', 'becomes Knight'], ['Thief', 'becomes Ninja'], ['Black Belt', 'becomes Master'],
      ['Red Mage', 'becomes Red Wizard'], ['White Mage', 'becomes White Wizard'], ['Black Mage', 'becomes Black Wizard']
    ],
    collect: [
      { name: 'Orbs lit', items: ['Earth', 'Fire', 'Water', 'Wind'] },
      { name: 'Story items',
        items: ['Lute', 'Crown', 'Crystal', 'Herb', 'Key', 'TNT', 'Adamant', 'Slab', 'Ruby', 'Rod', 'Floater', 'Chime', 'Tail', 'Cube', 'Bottle', 'Oxyale', 'Canoe'] },
      { name: 'Vehicles', items: ['Ship', 'Canoe', 'Airship'] }
    ],
    places: [
      ['Cornelia and the Temple of Fiends', 'Rescue Princess Sara. The king builds the bridge north.', ['Lute'], 'Garland'],
      ['Pravoka', 'Take the ship from the pirate Bikke.', ['Ship'], 'Bikke'],
      ['Elfland and the Marsh Cave', 'The elf prince sleeps under a curse. The Crown is deep in the Marsh Cave.', ['Crown'], ''],
      ['Northwest Castle', 'The king there is Astos in disguise.', ['Crystal'], 'Astos'],
      ['Matoya\'s Cave', 'The Crystal restores Matoya\'s sight: she gives the Herb that wakes the elf prince.', ['Herb'], ''],
      ['Elfland', 'The prince gives the Key that opens locked doors everywhere.', ['Key'], ''],
      ['Cornelia Castle', 'The Key opens the locked room with the TNT.', ['TNT'], ''],
      ['Dwarf Cave', 'Nerrick blasts the canal open with the TNT.', [], ''],
      ['Melmond and the Earth Cave', 'The Vampire is draining the land. Trade the Ruby to the Titan for passage.', ['Ruby'], 'Vampire'],
      ['Sage\'s Cave', 'Sarda gives the Rod to break the Earth Cave\'s stone plate.', ['Rod'], ''],
      ['Earth Cave (lower floors)', 'The first fiend.', ['Earth Orb'], 'Lich'],
      ['Crescent Lake', 'The sages give you the Canoe.', ['Canoe'], ''],
      ['Gurgu Volcano', 'The second fiend.', ['Fire Orb'], 'Kary'],
      ['Ice Cave', 'The Floater raises the airship from the desert.', ['Floater', 'Airship'], ''],
      ['Castle of Ordeals', 'Bring the Tail to Bahamut to change class.', ['Tail', 'Class change'], ''],
      ['Gaia and the Waterfall', 'The robot in the waterfall gives the Cube; the Bottle frees the fairy who makes Oxyale.', ['Cube', 'Bottle', 'Oxyale'], ''],
      ['Onrac and the Sunken Shrine', 'Breathe underwater with Oxyale. The Slab lets Dr. Unne teach the Lefein language.', ['Slab', 'Water Orb'], 'Kraken'],
      ['Lefein', 'The Chime opens the Mirage Tower.', ['Chime'], ''],
      ['Mirage Tower and Flying Fortress', 'The Cube takes you up to the fortress.', ['Wind Orb'], 'Tiamat'],
      ['Temple of Fiends, 2000 years ago', 'The lit orbs open the way into the past.', [], 'the four fiends again, Chaos']
    ],
    bosses: [
      ['Garland', 'Temple of Fiends', 'An easy first fight: attack and heal.'],
      ['Astos', 'Northwest Castle', 'He can kill with one spell: keep spare healing and finish him fast.'],
      ['Vampire', 'Earth Cave', 'Undead: fire and white magic that harms the undead work well.'],
      ['Lich', 'Earth Cave', 'Weak to fire.'],
      ['Kary', 'Gurgu Volcano', 'Weak to ice.'],
      ['Kraken', 'Sunken Shrine', 'Weak to lightning.'],
      ['Tiamat', 'Flying Fortress', 'No weakness to lean on: buff and hit hard.'],
      ['Chaos', 'Temple of Fiends', 'He can heal himself fully: keep up the pressure and your party\'s life.']
    ],
    missables: [],
    tips: [
      'Class change happens once, at Bahamut\'s cave with the Tail.'
    ]
  };
  var FF1_GBA_NAMES = {
    'Fighter': 'Warrior', 'Black Belt': 'Monk', 'Kary': 'Marilith', 'Crystal': 'Crystal Eye', 'Herb': 'Jolt Tonic', 'Key': 'Mystic Key',
    'TNT': 'Nitro Powder', 'Adamant': 'Adamantite', 'Slab': 'Rosetta Stone', 'Ruby': 'Star Ruby', 'Rod': 'Earth Rod', 'Floater': 'Levistone',
    'Tail': 'Rat\'s Tail', 'Cube': 'Warp Cube', 'Bottle': 'Bottled Faerie', 'Orbs': 'Crystals', 'Orb': 'Crystal',
    'Sara': 'Sarah'
  };
  var FF1_GBA_EXTRA = {
    collect: [{ name: 'Soul of Chaos (bonus dungeons)', note: 'Each opens after you beat its fiend.',
      items: ['Earthgift Shrine', 'Hellfire Chasm', 'Lifespring Grotto', 'Whisperwind Cove'] }],
    tips: ['Dawn of Souls uses magic points instead of the NES spell charges per level.']
  };

  var FF2 = {
    party: [
      ['Firion', ''], ['Maria', ''], ['Guy', ''], ['Minwu', 'for a while'], ['Josef', 'for a while'], ['Gordon', 'for a while'],
      ['Leila', 'for a while'], ['Ricard', 'for a while'], ['Leon', 'at the end']
    ],
    collect: [
      { name: 'Keywords', note: 'Learn words in conversation, then ask people about them.',
        items: ['Wild Rose', 'Mythril', 'Dreadnought', 'Ultima'] },
      { name: 'Key items', items: ['Mythril', 'Snowcraft', 'Goddess\'s Bell', 'Sunfire', 'Pendant', 'Wyvern Egg'] },
      { name: 'Soul of Rebirth (GBA bonus)', items: ['Minwu', 'Scott', 'Josef', 'Ricard'] }
    ],
    places: [
      ['Altair', 'Firion, Maria and Guy wake in Altair, where Princess Hilda leads the rebels.', ['Wild Rose'], ''],
      ['Semitt Falls', 'Fetch the Mythril with Minwu.', ['Mythril', 'Minwu joins'], ''],
      ['Salamand and the Snow Cavern', 'Josef joins and guides you through the Snow Cavern to the Goddess\'s Bell.', ['Josef joins', 'Snowcraft', 'Goddess\'s Bell'], 'Adamantoise'],
      ['Kashuon Keep', 'The Goddess\'s Bell opens the keep, where the Sunfire waits.', ['Sunfire'], ''],
      ['Dreadnought', 'Sneak aboard the Empire\'s airship and destroy it with the Sunfire.', [], ''],
      ['Deist', 'The last wyvern; Ricard joins.', ['Pendant', 'Wyvern Egg', 'Ricard joins'], ''],
      ['Mysidian Tower', 'Minwu breaks the seal on Ultima.', ['Ultima'], ''],
      ['The Cyclone', 'Ride the wyvern into the Emperor\'s storm.', [], 'Emperor'],
      ['Palamecia, Jade Passage and Pandaemonium', 'Leon joins for the last road into hell.', ['Leon joins'], 'Emperor']
    ],
    bosses: [
      ['Adamantoise', 'Snow Cavern', 'Very tough shell: use magic rather than weapons.'],
      ['Emperor', 'The Cyclone, Pandaemonium', 'He casts powerful magic: Blink and Shell help, and keep life high.']
    ],
    missables: ['Guest party members take their gear with them when they leave: unequip what you want to keep.'],
    tips: [
      'There are no levels: stats rise with what you do. Use a weapon type to raise its skill; take damage to raise HP.',
      'Spells level up with use. Casting a lot raises Intelligence or Spirit.'
    ]
  };

  // ------------------------------------------------------------------ Final Fantasy V Advance
  var FF5 = {
    party: [['Bartz', ''], ['Lenna', ''], ['Galuf', ''], ['Faris', ''], ['Krile', 'takes Galuf\'s place']],
    collect: [
      { name: 'Jobs: Wind crystal', items: ['Knight', 'Monk', 'Thief', 'White Mage', 'Black Mage', 'Blue Mage'] },
      { name: 'Jobs: Water crystal', items: ['Berserker', 'Red Mage', 'Summoner', 'Time Mage', 'Mystic Knight'] },
      { name: 'Jobs: Fire crystal', items: ['Beastmaster', 'Geomancer', 'Ninja', 'Ranger', 'Bard'] },
      { name: 'Jobs: Earth crystal', items: ['Dragoon', 'Dancer', 'Samurai', 'Chemist'] },
      { name: 'More jobs', items: ['Mime', 'Gladiator (GBA)', 'Cannoneer (GBA)', 'Oracle (GBA)', 'Necromancer (GBA)'] }
    ],
    places: [
      ['Tycoon Meteor', 'Bartz meets Lenna and Galuf.', ['Lenna joins', 'Galuf joins'], 'Goblin'],
      ['Pirates\' Hideout', 'Faris and her pirates join for the trip.', ['Faris joins'], ''],
      ['Tule and the Torna Canal', 'Sail through the canal.', [], 'Karlabos'],
      ['Wind Shrine', 'The wind crystal shatters.', ['Wind crystal jobs'], 'Wing Raptor'],
      ['Ship Graveyard', 'The ghost ship fight.', [], 'Siren'],
      ['Carwen and North Mountain', 'Help the wind drake.', [], 'Magissa and Forza'],
      ['Walse', 'The water crystal.', ['Water crystal jobs'], 'Shiva'],
      ['Karnak', 'The fire crystal and the escape.', ['Fire crystal jobs'], 'Iron Claw, Liquid Flame'],
      ['Library of the Ancients', 'Ifrit and the book monster.', ['Ifrit'], 'Byblos'],
      ['Ronka Ruins', 'The last crystal rises with the ruins.', ['Earth crystal jobs'], 'Soul Cannon, Archeoaevis'],
      ['Exdeath\'s Castle (Galuf\'s world)', 'The second world. Galuf faces Exdeath.', ['Krile joins'], 'Gilgamesh, Exdeath'],
      ['The Interdimensional Rift', 'The worlds join; the last climb.', [], 'Neo Exdeath']
    ],
    bosses: [
      ['Wing Raptor', 'Wind Shrine', 'Don\'t hit it while its wings are folded: it counters.'],
      ['Siren', 'Ship Graveyard', 'When she turns undead, healing items and Phoenix Downs hurt her.'],
      ['Byblos', 'Library of the Ancients', 'A book: fire is the obvious answer.'],
      ['Archeoaevis', 'Ronka Ruins', 'It changes form, each with its own weakness: Libra or Scan as it changes.'],
      ['Gilgamesh', 'Several times', 'A recurring rival; each fight he gets tougher.'],
      ['Neo Exdeath', 'The Interdimensional Rift', 'Four parts: take down the ones that heal or cast first.']
    ],
    missables: ['Blue magic is learned by being hit by it as a Blue Mage. Some monsters appear in only one world, so learn their skills while you can.'],
    tips: [
      'Abilities stay after you change job: a Freelancer or Mime uses the best of all you mastered.',
      'Mime comes from Gogo late in the game.'
    ]
  };

  // ------------------------------------------------------------------ Final Fantasy Tactics Advance
  var FFTA = {
    party: [['Marche', 'Soldier at the start'], ['Montblanc', 'Moogle'], ['Ritz', 'Viera'], ['Shara', 'Viera']],
    collect: [
      { name: 'Totema', items: ['Famfrit (Moogle)', 'Adrammelech (Bangaa)', 'Mateus (Nu Mou)', 'Ultima (Human)', 'Exodus (Viera)'] },
      { name: 'Human jobs', items: ['Soldier', 'Paladin', 'Fighter', 'Thief', 'Ninja', 'White Mage', 'Black Mage', 'Illusionist', 'Blue Mage', 'Archer', 'Hunter'] },
      { name: 'Bangaa jobs', items: ['Warrior', 'Dragoon', 'Defender', 'Gladiator', 'White Monk', 'Bishop', 'Templar'] },
      { name: 'Nu Mou jobs', items: ['White Mage', 'Black Mage', 'Time Mage', 'Illusionist', 'Alchemist', 'Beastmaster', 'Morpher', 'Sage'] },
      { name: 'Viera jobs', items: ['Fencer', 'Elementalist', 'Red Mage', 'White Mage', 'Summoner', 'Archer', 'Assassin', 'Sniper'] },
      { name: 'Moogle jobs', items: ['Animist', 'Mog Knight', 'Gunner', 'Thief', 'Juggler', 'Gadgeteer', 'Black Mage', 'Time Mage'] }
    ],
    places: [],
    bosses: [],
    missables: ['Some missions show up only for a while or only once: take the ones you want when they appear.'],
    tips: [
      'Check each day\'s laws before a battle: breaking one sends a unit to jail.',
      'Abilities come from equipment: master one (fill its AP) and the unit keeps it.',
      'Totema join as a race\'s summon once you beat them in the story.'
    ]
  };

  // ------------------------------------------------------------------ Final Fantasy Mystic Quest
  var FFMQ = {
    party: [['Benjamin', 'the hero'], ['Kaeli', 'axe'], ['Tristam', 'ninja stars and bombs'], ['Phoebe', 'bow'], ['Reuben', 'morning star']],
    collect: [
      { name: 'Crystals', items: ['Earth', 'Water', 'Fire', 'Wind'] },
      { name: 'Coins', note: 'Each opens a way at the Focus Tower.', items: ['Sand Coin', 'River Coin', 'Sun Coin', 'Sky Coin'] },
      { name: 'Key items', items: ['Elixir', 'Tree Wither', 'Wakewater', 'Venus Key', 'Multi-Key', 'Mask', 'Magic Mirror', 'Thunder Rock',
        'Captain\'s Cap', 'Libra Crest', 'Gemini Crest', 'Mobius Crest'] },
      { name: 'Weapons', items: ['Steel Sword', 'Knight Sword', 'Excalibur', 'Axe', 'Battle Axe', 'Giant\'s Axe', 'Cat Claw', 'Charm Claw',
        'Dragon Claw', 'Bomb', 'Jumbo Bomb', 'Mega Grenade'] }
    ],
    places: [
      ['Hill of Destiny', 'The old man tells Benjamin of the four crystals.', [], ''],
      ['Level Forest and Foresta', 'Kaeli joins; the forest is withered.', ['Kaeli joins'], ''],
      ['Sand Temple and Bone Dungeon', 'Tristam joins to raid the Bone Dungeon.', ['Tristam joins', 'Sand Coin', 'Earth crystal'], 'Flamerus Rex'],
      ['Focus Tower and Aquaria', 'Aquaria is frozen. Phoebe joins.', ['Phoebe joins'], ''],
      ['Wintry Cave and Ice Pyramid', 'The water crystal.', ['Water crystal'], 'Ice Golem'],
      ['Fireburg and the Mine', 'Reuben joins to save his father.', ['Reuben joins'], ''],
      ['Volcano and Lava Dome', 'The fire crystal.', ['Fire crystal'], 'Dualhead Hydra'],
      ['Alive Forest and Windia', 'The rainbow road and Windia\'s wind.', [], ''],
      ['Mount Gale and Pazuzu\'s Tower', 'The wind crystal.', ['Wind crystal'], 'Pazuzu'],
      ['Ship Dock and Mac\'s Ship', 'Captain Mac\'s ship.', ['Captain\'s Cap'], ''],
      ['Doom Castle', 'The Focus Tower\'s last stair.', [], 'Dark King']
    ],
    bosses: [
      ['Flamerus Rex', 'Bone Dungeon', 'Undead: the Cure and Life spells hurt it.'],
      ['Ice Golem', 'Ice Pyramid', 'A tough first big fight: keep life up and use bombs.'],
      ['Dualhead Hydra', 'Volcano', 'Hits hard on both heads: cure often.'],
      ['Pazuzu', 'Pazuzu\'s Tower', 'Keep life high and use your strongest weapon and spells.'],
      ['Dark King', 'Doom Castle', 'Several forms, each tougher: stock up on cures before the top.']
    ],
    missables: [],
    tips: [
      'Benjamin can jump gaps; many chests are reached that way.',
      'Battlefields on the world map give experience, gold or gear once cleared.',
      'Set the partner to AUTO in the menu if you don\'t want to control them.'
    ]
  };

  // ------------------------------------------------------------------ Final Fantasy VII (PS1, USA; three discs)
  var FF7 = {
    party: [
      ['Cloud', ''], ['Barret', 'gun arm: shoots from the back row'], ['Tifa', ''], ['Aeris', 'leaves at the end of disc 1'],
      ['Red XIII', ''], ['Yuffie', 'optional: met in a forest fight'], ['Cait Sith', ''],
      ['Vincent', 'optional: Shinra Mansion basement, Nibelheim'], ['Cid', '']
    ],
    collect: [
      { name: 'Summon materia', note: 'Knights of Round is in a cave on an island reached by a gold chocobo.',
        items: ['Choco/Mog', 'Shiva', 'Ifrit', 'Ramuh', 'Titan', 'Odin', 'Leviathan', 'Bahamut', 'Kjata', 'Alexander', 'Phoenix',
          'Neo Bahamut', 'Hades', 'Typoon', 'Bahamut ZERO', 'Knights of Round'] },
      { name: 'Enemy Skills', note: 'Equip Enemy Skill materia and be hit by the skill (some need Manipulate) to learn it.',
        items: ['Frog Song', 'L4 Suicide', 'Magic Hammer', 'White Wind', 'Big Guard', 'Angel Whisper', 'Dragon Force', 'Death Force',
          'Flame Thrower', 'Laser', 'Matra Magic', 'Bad Breath', 'Beta', 'Aqualung', 'Trine', 'Magic Breath', '????', 'Goblin Punch',
          'Chocobuckle', 'L5 Death', 'Death Sentence', 'Roulette', 'Shadow Flare', 'Pandora\'s Box'] },
      { name: 'Rare materia', items: ['Mime', 'W-Magic', 'W-Summon', 'W-Item', 'Quadra Magic', 'Ultima', 'Full Cure', 'HP<->MP',
          'Underwater', 'Enemy Skill', 'Master Command', 'Master Magic', 'Master Summon'] },
      { name: 'Cloud\'s Limit Breaks', items: ['Braver', 'Cross-slash', 'Blade Beam', 'Climhazzard', 'Meteorain', 'Finishing Touch', 'Omnislash'] },
      { name: 'Barret\'s Limit Breaks', items: ['Big Shot', 'Mindblow', 'Grenade Bomb', 'Hammerblow', 'Satellite Beam', 'Ungarmax', 'Catastrophe'] },
      { name: 'Tifa\'s Limit Breaks', items: ['Beat Rush', 'Somersault', 'Waterkick', 'Meteodrive', 'Dolphin Blow', 'Meteor Strike', 'Final Heaven'] },
      { name: 'Aeris\'s Limit Breaks', items: ['Healing Wind', 'Seal Evil', 'Breath of the Earth', 'Fury Brand', 'Planet Protector', 'Pulse of Life', 'Great Gospel'] },
      { name: 'Red XIII\'s Limit Breaks', items: ['Sled Fang', 'Lunatic High', 'Blood Fang', 'Stardust Ray', 'Howling Moon', 'Earth Rave', 'Cosmo Memory'] },
      { name: 'Yuffie\'s Limit Breaks', items: ['Greased Lightning', 'Clear Tranquil', 'Landscaper', 'Bloodfest', 'Gauntlet', 'Doom of the Living', 'All Creation'] },
      { name: 'Cait Sith\'s Limit Breaks', items: ['Dice', 'Slots'] },
      { name: 'Vincent\'s Limit Breaks', items: ['Galian Beast', 'Death Gigas', 'Hellmasker', 'Chaos'] },
      { name: 'Cid\'s Limit Breaks', items: ['Boost Jump', 'Dynamite', 'Hyper Jump', 'Dragon', 'Dragon Dive', 'Big Brawl', 'Highwind'] },
      { name: 'Chocobos', note: 'Bred at the Chocobo Farm from raced chocobos and nuts. Blue crosses rivers, green climbs mountains, black does both, gold crosses the sea.',
        items: ['Blue', 'Green', 'Black', 'Gold'] },
      { name: 'Gold Saucer', items: ['Battle Square', 'Chocobo Square (race)', 'Wonder Square', 'Speed Square', 'Event Square (the play)',
          'Round Square (the date)', 'Ghost Square'] },
      { name: 'Ultimate weapons', items: ['Ultima Weapon (Cloud)', 'Missing Score (Barret)', 'Premium Heart (Tifa)', 'Princess Guard (Aeris)',
          'Limited Moon (Red XIII)', 'Conformer (Yuffie)', 'HP Shout (Cait Sith)', 'Death Penalty (Vincent)', 'Venus Gospel (Cid)'] }
    ],
    places: [
      ['Disc 1: Mako Reactor 1', 'AVALANCHE bombs the first reactor.', ['Restore materia'], 'Guard Scorpion'],
      ['Disc 1: Sector 7 and Mako Reactor 5', 'The second bombing goes wrong; Cloud falls into the church in Sector 5.', [], 'Air Buster'],
      ['Disc 1: Sector 5, Wall Market and the sewer', 'Aeris joins; Cloud dresses up to get into Don Corneo\'s mansion.', ['Aeris joins'], 'Aps'],
      ['Disc 1: Sector 7 pillar', 'Shinra drops the plate on Sector 7.', [], 'Reno'],
      ['Disc 1: Shinra Building', 'Climb to the top to save Aeris; President Shinra is killed.', ['Red XIII joins'], 'Sample:H0512, Hundred Gunner, Rufus, Motor Ball'],
      ['Disc 1: Kalm', 'Cloud tells the story of Nibelheim five years ago.', [], ''],
      ['Disc 1: Chocobo Farm, Mythril Mine, Fort Condor', 'Buy Chocobo Lure to cross the marsh past the Midgar Zolom.', ['Chocobo Lure'], ''],
      ['Disc 1: Junon and the cargo ship', 'Rufus\'s parade, then stow away to Costa del Sol.', [], 'Bottomswell, Jenova BIRTH'],
      ['Disc 1: Costa del Sol, Mt. Corel, North Corel', 'Barret\'s home town, burnt by Shinra.', [], ''],
      ['Disc 1: Gold Saucer and Corel Prison', 'Framed for the killings at the Gold Saucer; Barret faces Dyne in the desert prison.', ['Cait Sith joins'], 'Dyne'],
      ['Disc 1: Gongaga', 'Zack\'s home town and a ruined reactor.', [], 'Reno and Rude'],
      ['Disc 1: Cosmo Canyon', 'Red XIII\'s home; the Cave of the Gi.', [], 'Gi Nattak'],
      ['Disc 1: Nibelheim and Mt. Nibel', 'The rebuilt village. Vincent sleeps in the Shinra Mansion basement.', ['Vincent (optional)'], 'Materia Keeper'],
      ['Disc 1: Rocket Town', 'Cid joins and the Tiny Bronco escapes.', ['Cid joins', 'Tiny Bronco'], 'Palmer'],
      ['Disc 1: Wutai (optional)', 'Yuffie runs off with the party\'s materia.', [], 'Rapps'],
      ['Disc 1: Temple of the Ancients', 'The Black Materia. Get the Keystone from Dio at the Gold Saucer first.', ['Keystone'], 'Red Dragon, Demons Gate'],
      ['Disc 1: Bone Village, Sleeping Forest, Forgotten Capital', 'Dig up the Lunar Harp to pass the forest; Aeris is lost.', ['Lunar Harp'], 'Jenova LIFE'],
      ['Disc 2: Icicle Inn, Great Glacier, Gaea\'s Cliff', 'Snowboard down, cross the glacier and climb the cliff.', [], 'Schizo'],
      ['Disc 2: Northern Crater', 'Cloud hands over the Black Materia; Meteor is called.', [], 'Jenova DEATH'],
      ['Disc 2: Junon', 'Tifa escapes her execution; the Highwind is yours.', ['Highwind'], ''],
      ['Disc 2: Mideel', 'Cloud is found in the town, lost in mako poisoning.', [], ''],
      ['Disc 2: the Huge Materia', 'North Corel train, Fort Condor, the underwater reactor at Junon and the rocket at Rocket Town.', [], 'Carry Armor, Rude'],
      ['Disc 2: Mideel (again)', 'The Ultimate Weapon attacks; Tifa sets Cloud\'s memories right in the Lifestream.', ['Cloud rejoins'], ''],
      ['Disc 2: Midgar', 'Diamond Weapon\'s attack; stop Hojo at the Mako Cannon.', [], 'Proud Clod, Hojo'],
      ['Disc 3: Northern Crater', 'The way down to Sephiroth; a last chance to save at the bottom.', [], 'Jenova SYNTHESIS, Bizarro Sephiroth, Safer Sephiroth']
    ],
    bosses: [
      ['Guard Scorpion', 'Mako Reactor 1', 'Do not attack while its tail is up: it answers with a counter. Bolt hits it hard.'],
      ['Air Buster', 'Mako Reactor 5', 'Weak to lightning; hit it from behind.'],
      ['Aps', 'Sector 5 sewer', 'Weak to fire.'],
      ['Reno', 'Sector 7 pillar', 'Break the Pyramid he traps someone in.'],
      ['Bottomswell', 'Junon', 'It flies out of reach of short weapons: use magic, Barret or the Enemy Skill. Break the Waterpolo bubble.'],
      ['Materia Keeper', 'Mt. Nibel', 'It absorbs fire; it uses Trine, an Enemy Skill to learn here.'],
      ['Demons Gate', 'Temple of the Ancients', 'Hits hard: Big Guard and healing every turn.'],
      ['Schizo', 'Gaea\'s Cliff', 'Two heads: one is fire, one is ice. Use the opposite element on each.'],
      ['Carry Armor', 'Underwater reactor, Junon', 'Take down both arms first: they grab party members.'],
      ['Safer Sephiroth', 'Northern Crater', 'Have healing for Supernova; Knights of Round and Omnislash end it quickly.']
    ],
    missables: [
      'Disc 1: Aeris leaves for good at the end of the disc. Take her materia off before the Forgotten Capital, and learn Great Gospel before then if you want it.',
      'Disc 1: Get the Keystone from Dio at the Gold Saucer before the Temple of the Ancients: the story waits for it.',
      'Disc 2: Losing at Fort Condor or letting the North Corel train get away costs that piece of Huge Materia.',
      'Before disc 3: Yuffie and Vincent can still be found late, but the side stories in Wutai and the Shinra Mansion are best done before the end.'
    ],
    tips: [
      'Materia grows as you fight: master a materia and it splits off a new copy.',
      'All-materia joined to a spell hits every enemy; Enemy Skill materia learns from monsters.',
      'Limit Breaks: kill enough enemies with a character to unlock the next of a level; the last one of each needs a manual item.',
      'Battle Square at the Gold Saucer: points buy Omnislash and W-Summon.',
      'Racing and breeding chocobos is the way to the gold chocobo and Knights of Round.'
    ]
  };

  var FF8 = {
    party: [
      ['Squall', ''], ['Zell', ''], ['Irvine', 'joins at Galbadia Garden'], ['Quistis', ''], ['Rinoa', 'joins in Timber'],
      ['Selphie', 'joins before Dollet'], ['Seifer', 'only for the Dollet mission'], ['Edea', 'joins on disc 3'],
      ['Laguna', 'in the dreams'], ['Kiros', 'in the dreams'], ['Ward', 'in the dreams']
    ],
    collect: [
      { name: 'GFs', note: 'Draw a GF from a boss before you win: the boss does not come back.',
        items: ['Quezacotl', 'Shiva', 'Ifrit', 'Siren', 'Brothers', 'Diablos', 'Carbuncle', 'Leviathan', 'Pandemona', 'Cerberus',
          'Alexander', 'Doomtrain', 'Bahamut', 'Cactuar', 'Tonberry', 'Eden'] },
      { name: 'Other summons', note: 'They come on their own in battle and cannot be junctioned.',
        items: ['Odin', 'Gilgamesh', 'Phoenix'] },
      { name: 'Magic', note: 'Lit when anyone holds at least one. Draw it from enemies and draw points, or refine it from items and cards.',
        items: ['Fire', 'Fira', 'Firaga', 'Blizzard', 'Blizzara', 'Blizzaga', 'Thunder', 'Thundara', 'Thundaga', 'Water', 'Aero', 'Bio',
          'Demi', 'Holy', 'Flare', 'Meteor', 'Quake', 'Tornado', 'Ultima', 'Apocalypse', 'Cure', 'Cura', 'Curaga', 'Life', 'Full-life',
          'Regen', 'Esuna', 'Dispel', 'Protect', 'Shell', 'Reflect', 'Aura', 'Double', 'Triple', 'Haste', 'Slow', 'Stop', 'Blind',
          'Confuse', 'Sleep', 'Silence', 'Break', 'Death', 'Drain', 'Pain', 'Berserk', 'Float', 'Zombie', 'Meltdown', 'Scan',
          'Full-cure', 'Wall', 'Rapture', 'Percent', 'Catastrophe', 'The End'] },
      { name: 'Cards, levels 1-5', note: 'Triple Triad: challenge anyone with a card game to play; Card Mod turns cards into items.',
        items: ['Geezard', 'Funguar', 'Bite Bug', 'Red Bat', 'Blobra', 'Gayla', 'Gesper', 'Fastitocalon-F', 'Blood Soul',
          'Caterchipillar', 'Cockatrice', 'Grat', 'Buel', 'Mesmerize', 'Glacial Eye', 'Belhelmel', 'Thrustaevis', 'Anacondaur',
          'Creeps', 'Grendel', 'Jelleye', 'Grand Mantis', 'Forbidden', 'Armadodo', 'Tri-Face', 'Fastitocalon', 'Snow Lion', 'Ochu',
          'SAM08G', 'Death Claw', 'Cactuar', 'Tonberry', 'Abyss Worm', 'Turtapod', 'Vysage', 'T-Rexaur', 'Bomb', 'Blitz', 'Wendigo',
          'Torama', 'Imp', 'Blue Dragon', 'Adamantoise', 'Hexadragon', 'Iron Giant', 'Behemoth', 'Chimera', 'PuPu', 'Elastoid',
          'GIM47N', 'Malboro', 'Ruby Dragon', 'Elnoyle', 'Tonberry King', 'Wedge, Biggs'] },
      { name: 'Cards, levels 6-7', items: ['Fujin, Raijin', 'Elvoret', 'X-ATM092', 'Granaldo', 'Gerogero', 'Iguion', 'Abadon', 'Trauma',
          'Oilboyle', 'Shumi Tribe', 'Krysta', 'Propagator', 'Jumbo Cactuar', 'Tri-Point', 'Gargantua', 'Mobile Type 8', 'Sphinxara',
          'Tiamat', 'BGH251F2', 'Red Giant', 'Catoblepas', 'Ultima Weapon'] },
      { name: 'Cards, levels 8-9 (rare)', note: 'One of each in the world: win them from the people who hold them.',
        items: ['Chubby Chocobo', 'Angelo', 'Gilgamesh', 'MiniMog', 'Chicobo', 'Quezacotl', 'Shiva', 'Ifrit', 'Siren', 'Sacred',
          'Minotaur', 'Carbuncle', 'Diablos', 'Leviathan', 'Odin', 'Pandemona', 'Cerberus', 'Alexander', 'Phoenix', 'Bahamut',
          'Doomtrain', 'Eden'] },
      { name: 'Cards, level 10 (rare)', items: ['Ward', 'Kiros', 'Laguna', 'Selphie', 'Quistis', 'Irvine', 'Zell', 'Rinoa', 'Edea',
          'Seifer', 'Squall'] }
    ],
    places: [
      ['Disc 1: Balamb Garden', 'Squall wakes in the infirmary. Quistis takes him to the Fire Cavern for the SeeD exam.', ['Quezacotl', 'Shiva', 'Magical Lamp (Diablos)'], ''],
      ['Disc 1: Fire Cavern', 'Beat the fire spirit inside the time limit.', ['Ifrit'], 'Ifrit'],
      ['Disc 1: Dollet', 'The field exam: hold the town square, then the communication tower on the hill.', ['Siren (draw it)'], 'Biggs and Wedge, Elvoret, X-ATM092'],
      ['Disc 1: Balamb Garden (graduation)', 'SeeD at last, and the dance.', [], ''],
      ['Disc 1: Timber', 'Help the Forest Owls take President Deling\'s train; Rinoa joins. First of Laguna\'s dreams.', ['Rinoa joins'], ''],
      ['Disc 1: Tomb of the Unknown King (optional)', 'A maze of corridors near Galbadia Garden.', ['Brothers'], 'Sacred, Minotaur'],
      ['Disc 1: Galbadia Garden', 'Through the forest; Irvine joins as the sniper.', ['Irvine joins'], ''],
      ['Disc 1: Deling City', 'The plan to shoot the sorceress at her parade.', ['Carbuncle (draw it)'], 'Iguion, Seifer, Edea'],
      ['Disc 2: D-District Prison', 'Escape the desert prison floor by floor.', [], 'Biggs and Wedge'],
      ['Disc 2: Missile Base', 'Selphie\'s team stops the missiles aimed at Trabia and Balamb.', [], 'BGH251F2'],
      ['Disc 2: Balamb Garden (MD Level)', 'Squall\'s team gets the Garden moving.', ['Leviathan (draw it)'], 'NORG'],
      ['Disc 2: Fisherman\'s Horizon', 'The Garden crashes into the town on the long bridge.', [], 'Iron Giants'],
      ['Disc 2: Balamb Town', 'Take the town back from Raijin and Fujin.', ['Pandemona (draw it)'], 'Raijin, Fujin'],
      ['Disc 2: Trabia Garden', 'Selphie\'s home, ruined by missiles; the orphanage comes back to the party.', [], ''],
      ['Disc 2: Galbadia Garden', 'The two Gardens clash.', ['Cerberus', 'Alexander (draw it from Edea)'], 'Cerberus, Fujin and Raijin, Seifer, Edea'],
      ['Disc 3: Edea\'s House and the White SeeD Ship', 'Look for Ellone; Rinoa does not wake.', [], ''],
      ['Disc 3: Great Salt Lake and Esthar', 'Carry Rinoa across the lake to the hidden city.', [], 'Abadon'],
      ['Disc 3: Lunar Base and space', 'The Lunar Cry; Rinoa and Squall in space, then the Ragnarok.', [], 'Propagators'],
      ['Disc 3: Sorceress Memorial and Edea\'s House', 'Squall goes back for Rinoa.', [], ''],
      ['Disc 3: Lunatic Pandora', 'Inside the floating structure to stop Adel.', [], 'Fujin and Raijin, Mobile Type 8, Seifer, Adel'],
      ['Disc 4: Ultimecia Castle', 'Win back the party\'s abilities one guardian at a time.', ['Abilities back'], 'Sphinxara, Tri-Point, Krysta, Gargantua, Red Giant, Catoblepas, Trauma, Tiamat, Ultimecia']
    ],
    bosses: [
      ['Ifrit', 'Fire Cavern', 'Blizzard from Shiva and ice magic; draw Cure from it.'],
      ['Elvoret', 'Dollet tower', 'Draw Siren from it before it falls; thunder works well.'],
      ['X-ATM092', 'Dollet', 'You can run from it: hit it until it kneels, then run to the beach.'],
      ['Edea', 'Deling City', 'Draw Carbuncle from Iguion first; Carbuncle\'s Reflect keeps Edea\'s magic off the party.'],
      ['NORG', 'Balamb Garden', 'Draw Leviathan from it before you win.'],
      ['Fujin', 'Balamb Town', 'Draw Pandemona from Fujin.'],
      ['Edea', 'Galbadia Garden', 'Draw Alexander from her.'],
      ['Abadon', 'Great Salt Lake', 'It is undead: Phoenix Downs and Life hit it hard.'],
      ['Adel', 'Lunatic Pandora', 'Rinoa is held in front of her: hit Adel without killing Rinoa.'],
      ['Ultimecia', 'Ultimecia Castle', 'Several forms one after another, and the fighters are picked at random: junction everyone well.']
    ],
    missables: [
      'Disc 1: Siren is drawn only from Elvoret at Dollet, and Carbuncle from Iguion at Deling City.',
      'Disc 2: Leviathan from NORG, Pandemona from Fujin at Balamb, Alexander from Edea at Galbadia Garden: draw them before winning.',
      'Disc 3: Odin waits in the Centra Ruins with a time limit; beaten, he joins and later gives way to Gilgamesh.',
      'Disc 4: only Ultimecia Castle and the world outside remain. Towns, card players and the rare cards they hold are gone.'
    ],
    tips: [
      'Junction magic to stats: 100 of a strong spell is worth more than levels. Enemies level up with you.',
      'Draw from every boss: many hold GFs or rare magic.',
      'Card Mod (Quezacotl) turns cards into items that refine into strong magic.',
      'Your SeeD rank pays a salary as you walk; the written tests in the menu raise it.',
      'Limit Breaks come more often at low HP or with Aura.'
    ]
  };

  var FF9 = {
    party: [
      ['Zidane', ''], ['Vivi', ''], ['Garnet (Dagger)', ''], ['Steiner', ''], ['Freya', 'joins in Lindblum'],
      ['Quina', 'joins in Qu\'s Marsh'], ['Eiko', 'joins in Conde Petie'], ['Amarant', 'joins in Conde Petie'],
      ['Beatrix', 'a guest on disc 3']
    ],
    collect: [
      { name: 'Garnet\'s eidolons', items: ['Shiva', 'Ifrit', 'Ramuh', 'Atomos', 'Odin', 'Leviathan', 'Bahamut', 'Ark'] },
      { name: 'Eiko\'s eidolons', items: ['Carbuncle', 'Fenrir', 'Phoenix', 'Madeen'] },
      { name: 'Chocobo Hot and Cold', note: 'Dig with Choco in the Chocobo Forest; Chocographs lead to treasure and new places.',
        items: ['Chocobo\'s Forest', 'Chocobo\'s Lagoon', 'Chocobo\'s Air Garden', 'Chocobo\'s Paradise', 'Choco can cross reefs',
          'Choco can climb mountains', 'Choco can cross the sea', 'Choco can fly'] },
      { name: 'Stellazzio coins', note: 'Take them to Queen Stella in Treno.',
        items: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius',
          'Pisces', 'Ophiuchus'] },
      { name: 'Side games', items: ['Tetra Master', 'Frog catching (Quina)', 'Mognet letters', 'Stiltzkin\'s bundles',
          'Friendly monsters', 'Ragtime Mouse quiz', 'Treno auction', 'Hippaul racing (Alexandria)'] }
    ],
    places: [
      ['Disc 1: Prima Vista and Alexandria', 'The Tantalus troupe plays "I Want to Be Your Canary" to kidnap Princess Garnet.', ['Vivi', 'Steiner', 'Garnet'], 'Baku, Steiner, Bomb'],
      ['Disc 1: Evil Forest', 'The theater ship crashes into a forest that holds people.', [], 'Prison Cage, Plant Brain'],
      ['Disc 1: Ice Cavern', 'A frozen way out of the Mist.', [], 'Black Waltz No. 1, Sealion'],
      ['Disc 1: Dali', 'A village with a windmill and a secret under it.', [], ''],
      ['Disc 1: Cargo ship to Lindblum', 'Black mages crew the airship.', [], 'Black Waltz No. 2'],
      ['Disc 1: Lindblum', 'Regent Cid is a bug; the Festival of the Hunt.', ['Freya joins'], 'Zaghnol'],
      ['Disc 1: Gizamaluke\'s Grotto and Burmecia', 'Alexandria attacks the rat kingdom.', [], 'Gizamaluke, Beatrix'],
      ['Disc 2: South Gate and Treno', 'Garnet and Steiner head home by cable car.', [], 'Black Waltz No. 3'],
      ['Disc 2: Cleyra', 'The city in the sandstorm tree.', [], 'Antlion, Beatrix'],
      ['Disc 2: Red Rose and Alexandria', 'Queen Brahne turns Odin on Cleyra.', ['Atomos'], 'Zorn and Thorn, Beatrix'],
      ['Disc 2: Pinnacle Rocks and Lindblum', 'Ramuh tests Garnet; Lindblum lies in ruins.', ['Ramuh'], ''],
      ['Disc 2: Qu\'s Marsh and Fossil Roo', 'Quina joins; through the old mine to the Outer Continent.', ['Quina joins'], 'Lani, Ralvurahva'],
      ['Disc 2: Conde Petie and the Black Mage Village', 'Dwarves, a wedding and a village of black mages.', ['Eiko joins'], ''],
      ['Disc 2: Madain Sari and the Iifa Tree', 'Eiko\'s ruined home; the tree that makes the Mist.', ['Amarant joins'], 'Lani, Scarlet Hair, Soulcage'],
      ['Disc 3: Alexandria', 'Garnet is crowned; Kuja brings Bahamut.', [], 'Ralvurahva'],
      ['Disc 3: Oeilvert and the Desert Palace', 'Kuja\'s errands and stones.', [], 'Valia Pira, Ark'],
      ['Disc 3: Esto Gaza and Mount Gulug', 'Rescue Eiko from Kuja.', [], 'Red Dragon, Meltigemini'],
      ['Disc 3: Ipsen\'s Castle and the four shrines', 'Mirrors open the way to Terra.', [], 'Taharka, Earth, Water, Fire and Wind guardians'],
      ['Disc 3: Terra, Bran Bal and Pandemonium', 'Where Zidane came from.', [], 'Amdusias, Abadon, Shell Dragon, Silver Dragon, Garland, Kuja'],
      ['Disc 4: Memoria and the Crystal World', 'The last dungeon; the past of the planet.', [], 'Deathguise, Lich, Maliris, Kraken, Tiamat, Kuja, Necron']
    ],
    bosses: [
      ['Plant Brain', 'Evil Forest', 'Weak to fire: Steiner\'s and Vivi\'s Magic Sword or Fire.'],
      ['Black Waltz No. 3', 'South Gate', 'Steiner and Garnet: heal often.'],
      ['Beatrix', 'Burmecia, Cleyra, Alexandria', 'You cannot win; stay alive until she ends it.'],
      ['Soulcage', 'Iifa Tree', 'It is undead: Life or a Phoenix Down hurts it badly.'],
      ['Valia Pira', 'Desert Palace', 'Only some of the party can fight: give them the right abilities first.'],
      ['Kuja', 'Pandemonium and the Crystal World', 'Ultima at the end of the last fight is part of the story.'],
      ['Necron', 'Crystal World', 'Heal against Grand Cross; Auto-Life and Reflect help.'],
      ['Ozma', 'Chocobo\'s Air Garden (optional)', 'Very hard: Doom, Holy and Curse. Easier after the Chocobo Hot and Cold treasures.']
    ],
    missables: [
      'Excalibur II: reach the last save point in Memoria in less than 12 hours of play time.',
      'Stiltzkin the moogle sells a bundle each time you meet him, cheaper than buying the items one by one; the offer goes when he moves on.',
      'Quina\'s frogs: always leave a male and a female in Qu\'s Marsh so they breed.',
      'Disc 4: Ozma, Hades and the last Chocobo Hot and Cold treasures are best done before Memoria.'
    ],
    tips: [
      'Abilities come from equipment: wear it until the ability is learned (AP).',
      'Garnet loses her eidolons for a while on disc 2; Eiko\'s summons fill the gap.',
      'Trance fills as a character takes hits.',
      'Magic stones decide how many abilities a character can turn on at once.'
    ]
  };

  // ------------------------------------------------------------------ Final Fantasy Tactics (PS1)
  var FFT = {
    party: [
      ['Ramza', ''], ['Delita', 'a guest in Chapter 1'], ['Agrias', 'joins in Chapter 2'], ['Mustadio', 'joins in Chapter 2'],
      ['Rafa', 'joins in Chapter 3'], ['Malak', 'joins in Chapter 3'], ['Orlandu', 'joins in Chapter 4'],
      ['Meliadoul', 'joins in Chapter 4'], ['Beowulf', 'side quest, Chapter 4'], ['Reis', 'side quest, Chapter 4'],
      ['Worker 8', 'side quest in Goug, Chapter 4'], ['Cloud', 'side quest, Chapter 4'], ['Byblos', 'in Midlight\'s Deep']
    ],
    collect: [
      { name: 'Jobs', note: 'Each job opens from levels in the ones before it.',
        items: ['Squire', 'Chemist', 'Knight', 'Archer', 'Monk', 'Priest', 'Wizard', 'Time Mage', 'Summoner', 'Thief',
          'Mediator', 'Oracle', 'Geomancer', 'Lancer', 'Samurai', 'Ninja', 'Calculator', 'Bard', 'Dancer', 'Mime'] },
      { name: 'Zodiac Stones', items: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius',
          'Capricorn', 'Aquarius', 'Pisces', 'Serpentarius'] },
      { name: 'Side places', items: ['Midlight\'s Deep (Warjilis)', 'Goug (Worker 8)', 'Zarghidas (the flower seller)', 'Lionel (Beowulf\'s errands)'] }
    ],
    places: [
      ['Prologue: Orbonne Monastery', 'Ramza guards Princess Ovelia as a mercenary.', [], ''],
      ['Chapter 1: Gariland and Mandalia Plains', 'A flashback: Ramza and Delita as cadets, and the Death Corps.', ['Algus joins'], ''],
      ['Chapter 1: Igros, Sweegy Woods and Dorter', 'Chasing the Death Corps for Marquis Elmdor.', [], ''],
      ['Chapter 1: Thieves Fort, Lenalia Plateau and Fovoham Plains', 'The Death Corps leaders.', [], 'Miluda, Wiegraf'],
      ['Chapter 1: Ziekden Fortress', 'Delita\'s sister is taken; the flashback ends.', [], 'Algus'],
      ['Chapter 2: Orbonne Monastery to Zaland', 'Ramza and Agrias protect Ovelia; Mustadio is chased by the church.', ['Agrias joins', 'Mustadio joins'], ''],
      ['Chapter 2: Zirekile Falls and Goug', 'Gafgarion turns; Mustadio\'s father in Goug.', [], 'Gafgarion'],
      ['Chapter 2: Lionel Castle', 'Cardinal Draclau and the first Lucavi.', [], 'Gafgarion, Queklain'],
      ['Chapter 3: Goland, Lesalia and the Underground Book Storage', 'The church hunts the stones.', [], 'Zalmo, Izlude'],
      ['Chapter 3: Yardow and Riovanes Castle', 'Rafa and Malak; Wiegraf alone with Ramza.', ['Rafa joins', 'Malak joins'], 'Wiegraf, Velius'],
      ['Chapter 4: Bervenia, Zeirchele Falls and Limberry Castle', 'Delita and Ovelia; Elmdor.', ['Meliadoul joins'], 'Elmdor, Zalera'],
      ['Chapter 4: Igros Castle and St. Murond Temple', 'Ramza\'s brothers.', ['Orlandu joins'], 'Adramelk'],
      ['Chapter 4: Murond Death City to the Graveyard of Airships', 'The last road.', [], 'Hashmalum, Altima']
    ],
    bosses: [
      ['Wiegraf', 'Fovoham Plains, Riovanes Castle', 'At Riovanes Ramza fights him alone, then Velius right after: give Ramza strong gear and healing first.'],
      ['Algus', 'Ziekden Fortress', 'Fast and fragile: hit him from range.'],
      ['Gafgarion', 'Zirekile Falls, Lionel Castle', 'His sword drains life: keep your units healthy.'],
      ['Queklain', 'Lionel Castle', 'Its Nightmare puts units to sleep: bring items that cure sleep.'],
      ['Elmdor', 'Limberry Castle', 'Hard to hit: magic and guns help.'],
      ['Altima', 'Graveyard of Airships', 'Two forms in a row: keep healers and Phoenix Downs ready.']
    ],
    missables: [
      'Before Riovanes Castle, save to a second file: Ramza must win alone against Wiegraf, and a single save can leave you stuck.',
      'Gafgarion leaves with what he wears.',
      'Some special characters (Beowulf, Reis, Cloud, Worker 8, Byblos) come only from Chapter 4 side quests.'
    ],
    tips: [
      'Brave and Faith shape a unit: high Faith makes magic stronger both ways; Brave under 10 makes a unit leave.',
      'Units can learn abilities from a job and use them in another: mix jobs.',
      'Propositions in bars send idle units on errands for money and items.'
    ]
  };

  // Final Fantasy Anthology (PS1) names the people and jobs as below, read from its menus. Places and bosses keep the
  // GBA names used above.
  var FF5_PS1_NAMES = {
    'Lenna': 'Reina', 'Mystic Knight': 'Sorcerer', 'Dragoon': 'Lancer', 'Ranger': 'Hunter', 'Beastmaster': 'Trainer',
    'Freelancer': 'Bare'
  };
  function ff5ps1() {
    var o = renamed(FF5, FF5_PS1_NAMES);
    o.collect = o.collect.map(function (c) { return c.name === 'More jobs' ? { name: c.name, items: ['Mime'] } : c; });
    o.tips = o.tips.concat(['This translation calls money GP and the Freelancer job Bare. Places and bosses here use the GBA names.']);
    return o;
  }

  // Final Fantasy Origins (PS1): Dawn of Souls took its translation from Origins, so its names are used for both
  // games; Guy is Gus. No bonus dungeons, and Final Fantasy I keeps the spell charges per level.
  function origins1() {
    var o = renamed(FF1, FF1_GBA_NAMES);
    o.tips = o.tips.concat(['Origins keeps the original spell charges per level of magic. Easy mode makes levels and items come faster.']);
    return o;
  }
  function origins2() {
    var o = renamed(FF2, { 'Guy': 'Gus' });
    o.collect = o.collect.filter(function (c) { return c.name.indexOf('GBA') < 0; });
    return o;
  }

  function merge(base, extra) {
    var o = JSON.parse(JSON.stringify(base));
    Object.keys(extra).forEach(function (k) { o[k] = (o[k] || []).concat(extra[k]); });
    return o;
  }

  // ------------------------------------------------------------------ Final Fantasy III (DS)
  // The jobs are listed in the game's own order (the Job screen's).
  var FF3DS = {
    party: [
      ['Luneth', 'found by the Wind Crystal at the start'], ['Arc', 'Luneth\'s friend from Ur'], ['Refia', 'from Kazus'],
      ['Ingus', 'a soldier of Castle Sasune']
    ],
    collect: [
      { name: 'Crystals', note: 'Each crystal gives the heroes new jobs.', items: ['Wind Crystal', 'Fire Crystal', 'Water Crystal', 'Earth Crystal'] },
      { name: 'Jobs', note: 'Freelancer is the job you start in; Ninja and Sage come last, at the end of the game. Onion Knight was opened by Mognet mail.',
        items: ['Freelancer', 'Onion Knight', 'Warrior', 'Monk', 'White Mage', 'Black Mage', 'Red Mage', 'Ranger', 'Knight', 'Thief',
          'Scholar', 'Geomancer', 'Dragoon', 'Viking', 'Dark Knight', 'Evoker', 'Bard', 'Black Belt', 'Devout', 'Magus', 'Summoner',
          'Sage', 'Ninja'] }
    ],
    places: [
      ['Altar Cave', 'Luneth falls into the cave under Ur and finds the Wind Crystal, which chooses him.', ['Wind Crystal'], 'Land Turtle'],
      ['Ur', 'Luneth\'s home village; Arc joins.', [], ''],
      ['Kazus', 'A town cursed by the Djinn: its people are ghosts. Refia joins.', [], ''],
      ['Castle Sasune and the Sealed Cave', 'Ingus and Princess Sara; the Djinn waits in the Sealed Cave.', [], 'Djinn'],
      ['Canaan and the Dragon\'s Peak', 'Desch, a man with no memory, joins for a while.', [], ''],
      ['Tower of Owen', 'Desch remembers who he is.', [], 'Medusa'],
      ['The Fire Crystal', 'The second crystal and its jobs.', ['Fire Crystal'], ''],
      ['The surface world', 'The airship leaves the Floating Continent: a far larger world lies below it.', [], ''],
      ['The Water Crystal', 'Aria, the maiden of the Water Crystal, travels with the heroes.', ['Water Crystal'], ''],
      ['The Earth Crystal', 'The last of the four crystals.', ['Earth Crystal'], ''],
      ['Eureka', 'The hidden place where the last jobs wait.', [], ''],
      ['Crystal Tower', 'Xande\'s tower.', [], 'Xande'],
      ['World of Darkness', 'The last dungeon, past the four dark crystals.', [], 'Cloud of Darkness']
    ],
    bosses: [
      ['Land Turtle', 'Altar Cave', 'The first boss: heal between rounds and keep attacking.'],
      ['Djinn', 'Sealed Cave', 'Weak to ice: Blizzard spells and items do the most.'],
      ['Medusa', 'Tower of Owen', 'Turns members to stone: carry Golden Needles.'],
      ['Xande', 'Crystal Tower', 'A long fight: keep healers on their feet.'],
      ['Cloud of Darkness', 'World of Darkness', 'Her strongest attack hits everyone: heal often and use your best jobs.']
    ],
    missables: [
      'The Crystal Tower and the World of Darkness are one long run with no save point: keep a save from before them, and Quicksave on the way.'
    ],
    tips: [
      'A job change leaves a hero weaker for a few fights while they settle in: change jobs before a dungeon, not inside it.',
      'Job levels rise as a hero acts in a job and make it stronger; levels in one job do not carry to another.',
      'Magic is bought in shops and cast with charges per spell level, refilled by rest at an inn or a Tent.'
    ]
  };

  // ------------------------------------------------------------------ Final Fantasy Crystal Chronicles: Echoes of Time (DS)
  var FFCC_EOT = {
    party: [['Your hero', 'made at the start: Clavat, Lilty, Yuke or Selkie']],
    collect: [
      { name: 'Tribes', note: 'Clavats are balanced, Lilties hit hard, Yukes are mages, Selkies are quick.',
        items: ['Clavat', 'Lilty', 'Yuke', 'Selkie'] }
    ],
    places: [],
    bosses: [],
    missables: [],
    tips: [
      'Magic is aimed with a circle on the screen; cast the same or different spells on one spot to join them into stronger ones.',
      'Anything that can be lifted can be thrown: many puzzles need a block, a bomb or a friend carried across.',
      'Up to four players can share a game, and the DS game plays with the Wii one.'
    ]
  };

  // ------------------------------------------------------------------ Final Fantasy Fables: Chocobo Tales (DS)
  var FABLES = {
    party: [['Chocobo', 'the hero'], ['Shirma', 'a white mage from the farm'], ['Croma', 'a young black mage']],
    collect: [],
    places: [],
    bosses: [],
    missables: [],
    tips: [
      'Pop-Up Duel cards come from the story and the mini-games; the companion reads how many you hold.',
      'Menu, Cards shows every card you hold, and its Deck button picks the cards you duel with.'
    ]
  };

  // ------------------------------------------------------------------ Final Fantasy: The 4 Heroes of Light (DS)
  var HEROES = {
    party: [['Brandt', 'leaves Horne on his fourteenth birthday'], ['Jusqua', 'his friend'], ['Yunita', 'a girl from Horne'],
      ['Aire', 'the princess of Horne']],
    collect: [],
    places: [],
    bosses: [],
    missables: [],
    tips: [
      'Every action costs AP; Boost spends a turn to gain AP for a stronger turn later.',
      'Crowns are the jobs: put one on to change job, and gems make it stronger.',
      'The bag holds 15 things at a time, shown by the number beside it.'
    ]
  };

  // ------------------------------------------------------------------ Final Fantasy Tactics A2: Grimoire of the Rift (DS)
  var FFTA2 = {
    party: [['Luso', 'drawn into Ivalice by a book'], ['Cid', 'leader of the clan Luso joins'], ['Adelle', 'a thief who joins Luso']],
    collect: [],
    places: [],
    bosses: [],
    missables: [],
    tips: [
      'Each battle has a Judge\'s law: keep it for a bonus at the end; break it and the clan privilege for that fight is lost.',
      'Quests are taken at the Pub; their loot turns into new gear at the Bazaar.',
      'Areas won at the Auction House give the clan bonuses.',
      'Clan talents grow as quests are done; some quests ask for a talent level.'
    ]
  };

  // ------------------------------------------------------------------ Final Fantasy XII: Revenant Wings (DS)
  var REVENANT = {
    party: [['Vaan', 'sky pirate'], ['Penelo', 'sky pirate'], ['Kytes', 'Vaan\'s friend'], ['Filo', 'a girl who joins the crew'],
      ['Llyud', 'an aegyl'], ['Balthier', 'sky pirate'], ['Fran', 'Balthier\'s partner'], ['Basch', 'judge magister'], ['Ashe', 'queen of Dalmasca']],
    collect: [],
    places: [],
    bosses: [],
    missables: [],
    tips: [
      'Melee units beat ranged ones, ranged beat flying, and flying beat melee.',
      'Menu, Ring of Pacts picks the espers a battle can summon.',
      'Leaders are melee, ranged or flying: their status page says which, with their weakness and resistance.'
    ]
  };

  // ------------------------------------------------------------------ Final Fantasy Crystal Chronicles: Ring of Fates (DS)
  var RINGFATES = {
    party: [['Yuri', 'a Clavat boy'], ['Chelinka', 'his twin sister'], ['Alhanalem', 'joins on the way'], ['Meeth', 'joins on the way'],
      ['Gnash', 'joins on the way']],
    collect: [],
    places: [],
    bosses: [],
    missables: [],
    tips: [
      'Spells are cast from magicite picked up on the way; cast on one spot together they join into a stronger spell.',
      'Story Mode, Multiplay and the Mog Trader are on the title menu.'
    ]
  };

  var GAMES = {
    1: { title: 'Final Fantasy II (SNES)', short: 'FF II', system: 'SNES', checked: false,
         parts: [renamed(FF4, FF4_SNES_NAMES)] },
    2: { title: 'Final Fantasy III (SNES)', short: 'FF III', system: 'SNES', checked: false, parts: [FF6] },
    3: { title: 'Final Fantasy Mystic Quest', short: 'MQ', system: 'SNES', checked: false, parts: [FFMQ] },
    4: { title: 'Final Fantasy (NES)', short: 'FF', system: 'NES', checked: false,
         parts: [merge(FF1, { tips: ['Mages buy spells in shops, and each level of magic holds only three of its four spells: choose.',
           'A few NES spells do nothing at all, TMPR being the best known.'] })] },
    5: { title: 'Final Fantasy I & II: Dawn of Souls', short: 'DoS', system: 'GBA', checked: false,
         parts: [merge(renamed(FF1, FF1_GBA_NAMES), FF1_GBA_EXTRA), FF2], partNames: ['FF I', 'FF II'] },
    6: { title: 'Final Fantasy IV Advance', short: 'FF IV', system: 'GBA', checked: false,
         parts: [merge(FF4, { collect: [{ name: 'Bonus', items: ['Lunar Ruins', 'Party change at the end'] }] })] },
    7: { title: 'Final Fantasy V Advance', short: 'FF V', system: 'GBA', checked: false, parts: [FF5] },
    8: { title: 'Final Fantasy VI Advance', short: 'FF VI', system: 'GBA', checked: false,
         parts: [merge(renamed(FF6, FF6_GBA_NAMES), { collect: [{ name: 'GBA espers', items: ['Leviathan', 'Gilgamesh', 'Cactuar', 'Diabolos'] },
           { name: 'GBA bonus', items: ['Dragons\' Den', 'Soul Shrine'] }] })] },
    9: { title: 'Final Fantasy Tactics Advance', short: 'FFTA', system: 'GBA', checked: false, parts: [FFTA] },
    10: { title: 'Final Fantasy VII', short: 'FF VII', system: 'PS1', checked: false, parts: [FF7] },
    11: { title: 'Final Fantasy VIII', short: 'FF VIII', system: 'PS1', checked: false, parts: [FF8] },
    12: { title: 'Final Fantasy IX', short: 'FF IX', system: 'PS1', checked: false, parts: [FF9] },
    13: { title: 'Final Fantasy V (Anthology)', short: 'FF V', system: 'PS1', checked: false, parts: [ff5ps1()] },
    14: { title: 'Final Fantasy Origins', short: 'Origins', system: 'PS1', checked: false, parts: [origins1(), origins2()],
          partNames: ['FF I', 'FF II'] },
    15: { title: 'Final Fantasy Tactics', short: 'FFT', system: 'PS1', checked: false, parts: [FFT] },
    16: { title: 'Final Fantasy VI (Anthology)', short: 'FF VI', system: 'PS1', checked: false, parts: [FF6] },
    17: { title: 'Final Fantasy IV (Chronicles)', short: 'FF IV', system: 'PS1', checked: false, parts: [FF4] },
    18: { title: 'Final Fantasy III (DS)', short: 'FF III', system: 'DS', checked: false, parts: [FF3DS] },
    19: { title: 'Crystal Chronicles: Echoes of Time', short: 'EoT', system: 'DS', checked: false, parts: [FFCC_EOT] },
    20: { title: 'Final Fantasy Fables: Chocobo Tales', short: 'Fables', system: 'DS', checked: false, parts: [FABLES] },
    21: { title: 'Final Fantasy: The 4 Heroes of Light', short: '4 Heroes', system: 'DS', checked: false, parts: [HEROES] },
    22: { title: 'Final Fantasy Tactics A2: Grimoire of the Rift', short: 'FFTA2', system: 'DS', checked: false, parts: [FFTA2] },
    23: { title: 'Final Fantasy XII: Revenant Wings', short: 'RW', system: 'DS', checked: false, parts: [REVENANT] },
    24: { title: 'Crystal Chronicles: Ring of Fates', short: 'RoF', system: 'DS', checked: false, parts: [RINGFATES] },
    25: { title: 'Final Fantasy IV (DS)', short: 'FF IV', system: 'DS', checked: false,
          parts: [merge(FF4, { tips: ['Augments are abilities given to a character; several come from party members as they leave.',
            'Whyt, Rydia\'s own eidolon, grows through the touch-screen mini-games.'] })] }
  };

  return { GAMES: GAMES, renamed: renamed };
})();

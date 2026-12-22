// Zelda Checklists: the Zelda games the app doesn't play, as lists to tick by hand. GPL-3.0-or-later.
// Written by hand from general knowledge of the games (names as the English releases give them); nothing is copied
// from the games or from wikis. Each section's key starts the tick keys (key + number), saved per game.
(function () {
'use strict';
window.ZCL = {
  GAMES: {
    1: { title: 'The Wind Waker', short: 'Wind Waker', sections: [
      { name: 'Dungeons', key: 'd', items: ['Dragon Roost Cavern (Gohma)', 'Forbidden Woods (Kalle Demos)', 'Tower of the Gods (Gohdan)',
        'Forsaken Fortress', 'Earth Temple (Jalhalla)', 'Wind Temple (Molgera)', "Ganon's Tower"] },
      { name: "Goddess Pearls", key: 'p', items: ["Din's Pearl", "Farore's Pearl", "Nayru's Pearl"] },
      { name: 'Triforce Shards', key: 't', items: ['Shard 1', 'Shard 2', 'Shard 3', 'Shard 4', 'Shard 5', 'Shard 6', 'Shard 7', 'Shard 8'] },
      { name: 'The end', key: 'e', items: ['Master Sword', 'Ganondorf beaten'] }] },
    2: { title: 'Four Swords Adventures', short: 'Four Swords Adv.', sections: [
      { name: 'Levels', key: 'l', items: ['Level 1', 'Level 2', 'Level 3', 'Level 4', 'Level 5', 'Level 6', 'Level 7', 'Level 8'] },
      { name: 'The end', key: 'e', items: ['Ganon beaten'] }],
      note: 'Each level has three stages; the stage names are not written yet.' },
    3: { title: 'Twilight Princess', short: 'Twilight Princess', sections: [
      { name: 'Dungeons', key: 'd', items: ['Forest Temple (Diababa)', 'Goron Mines (Fyrus)', 'Lakebed Temple (Morpheel)',
        "Arbiter's Grounds (Stallord)", 'Snowpeak Ruins (Blizzeta)', 'Temple of Time (Armogohma)', 'City in the Sky (Argorok)',
        'Palace of Twilight (Zant)', 'Hyrule Castle (Ganondorf)'] },
      { name: 'Hidden Skills', key: 's', items: ['Ending Blow', 'Shield Attack', 'Back Slice', 'Helm Splitter', 'Mortal Draw',
        'Jump Strike', 'Great Spin'] },
      { name: 'Twilight', key: 't', items: ['Faron Province restored', 'Eldin Province restored', 'Lanayru Province restored'] }] },
    4: { title: 'Skyward Sword', short: 'Skyward Sword', sections: [
      { name: 'Dungeons', key: 'd', items: ['Skyview Temple (Ghirahim)', 'Earth Temple (Scaldera)', 'Lanayru Mining Facility (Moldarach)',
        'Ancient Cistern (Koloktos)', 'Sandship (Tentalus)', 'Fire Sanctuary (Ghirahim)', 'Sky Keep'] },
      { name: 'Sacred Flames', key: 'f', items: ["Farore's Flame", "Nayru's Flame", "Din's Flame"] },
      { name: 'Silent Realms', key: 'r', items: ['Faron', 'Eldin', 'Lanayru', 'Skyloft'] },
      { name: 'The end', key: 'e', items: ['Demise beaten', 'Hero Mode cleared'] }] },
    5: { title: 'Ocarina of Time 3D', short: 'Ocarina 3D', sections: [
      { name: 'Spiritual Stones', key: 's', items: ['Kokiri Emerald (Inside the Deku Tree, Gohma)', "Goron Ruby (Dodongo's Cavern, King Dodongo)",
        "Zora Sapphire (Jabu-Jabu's Belly, Barinade)"] },
      { name: 'Medallions', key: 'm', items: ['Light', 'Forest (Forest Temple, Phantom Ganon)', 'Fire (Fire Temple, Volvagia)',
        'Water (Water Temple, Morpha)', 'Shadow (Shadow Temple, Bongo Bongo)', 'Spirit (Spirit Temple, Twinrova)'] },
      { name: 'Songs', key: 'n', items: ["Zelda's Lullaby", "Epona's Song", "Saria's Song", "Sun's Song", 'Song of Time', 'Song of Storms',
        'Minuet of Forest', 'Bolero of Fire', 'Serenade of Water', 'Nocturne of Shadow', 'Requiem of Spirit', 'Prelude of Light'] },
      { name: 'The end', key: 'e', items: ["Ganon's Castle", 'Ganon beaten', 'Master Quest cleared'] }] },
    6: { title: 'A Link Between Worlds', short: 'Link Between Worlds', sections: [
      { name: 'Hyrule', key: 'h', items: ['Eastern Palace (Yuga)', 'House of Gales (Margomill)', 'Tower of Hera (Moldorm)',
        'Hyrule Castle (Yuga)'] },
      { name: 'Lorule', key: 'l', items: ['Dark Palace (Gemesaur King)', 'Swamp Palace (Arrghus)', 'Skull Woods (Knucklemaster)',
        "Thieves' Hideout (Stalblind)", 'Ice Ruins (Dharkstare)', 'Desert Palace (Zaganaga)', 'Turtle Rock (Grinexx)'] },
      { name: 'The end', key: 'e', items: ['Lorule Castle', 'Yuga Ganon beaten', 'Hero Mode cleared'] }],
      note: "Mother Maiamai's 100 lost children are not listed one by one." },
    7: { title: "Majora's Mask 3D", short: "Majora's Mask 3D", sections: [
      { name: 'Temples', key: 'd', items: ['Woodfall Temple (Odolwa)', 'Snowhead Temple (Goht)', 'Great Bay Temple (Gyorg)',
        'Stone Tower Temple (Twinmold)'] },
      { name: 'Transformation masks', key: 'm', items: ['Deku Mask', 'Goron Mask', 'Zora Mask', 'Fierce Deity Mask'] },
      { name: 'Songs', key: 'n', items: ['Song of Time', 'Song of Healing', "Epona's Song", 'Song of Soaring', 'Song of Storms',
        'Sonata of Awakening', "Goron Lullaby", 'New Wave Bossa Nova', 'Elegy of Emptiness', 'Oath to Order'] },
      { name: 'The end', key: 'e', items: ['The Moon', 'Majora beaten'] }] },
    8: { title: 'Tri Force Heroes', short: 'Tri Force Heroes', sections: [
      { name: 'Areas', key: 'a', items: ['Woodlands', 'Riverside', 'Volcano', 'Ice Cavern', 'Fortress', 'Dunes', 'Ruins', 'Sky Realm'] },
      { name: 'The end', key: 'e', items: ['Lady Maud beaten', 'Den of Trials'] }],
      note: 'Each area has four stages; the stage names are not written yet.' },
    9: { title: 'Breath of the Wild', short: 'Breath of the Wild', sections: [
      { name: 'The story', key: 's', items: ['Great Plateau (the paraglider)', 'Kakariko Village', 'Hateno Ancient Tech Lab', 'Master Sword'] },
      { name: 'Divine Beasts', key: 'b', items: ['Vah Ruta (Waterblight Ganon)', 'Vah Rudania (Fireblight Ganon)', 'Vah Medoh (Windblight Ganon)',
        'Vah Naboris (Thunderblight Ganon)'] },
      { name: 'The end', key: 'e', items: ['Hyrule Castle', 'Calamity Ganon beaten'] },
      { name: 'Downloadable content', key: 'x', items: ['Trial of the Sword', "The Champions' Ballad"] }],
      note: 'Shrines, towers, memories and Korok seeds are not listed one by one.' },
    10: { title: "Link's Awakening (2019)", short: "Link's Awakening", sections: [
      { name: 'Instruments', key: 'i', items: ['Full Moon Cello (Tail Cave)', 'Conch Horn (Bottle Grotto)', "Sea Lily's Bell (Key Cavern)",
        "Surf Harp (Angler's Tunnel)", "Wind Marimba (Catfish's Maw)", 'Coral Triangle (Face Shrine)', "Organ of Evening Calm (Eagle's Tower)",
        'Thunder Drum (Turtle Rock)'] },
      { name: 'Extras', key: 'x', items: ['Color Dungeon', 'L-2 Sword (Seashell Mansion)', 'Trading sequence finished'] },
      { name: 'The end', key: 'e', items: ['The Wind Fish wakes'] }] },
    11: { title: 'Tears of the Kingdom', short: 'Tears of the Kingdom', sections: [
      { name: 'The story', key: 's', items: ['Great Sky Island', 'Lookout Landing', "The Dragon's Tears", 'Master Sword'] },
      { name: 'Regional temples', key: 't', items: ['Wind Temple (Colgera, with Tulin)', 'Fire Temple (Marbled Gohma, with Yunobo)',
        'Water Temple (Mucktorok, with Sidon)', 'Lightning Temple (Queen Gibdo, with Riju)', 'Spirit Temple (Seized Construct, with Mineru)'] },
      { name: 'The end', key: 'e', items: ['Hyrule Castle', 'Demon King Ganondorf beaten'] }],
      note: 'Shrines, Skyview Towers, lightroots and Korok seeds are not listed one by one.' },
    12: { title: 'Echoes of Wisdom', short: 'Echoes of Wisdom', sections: [
      { name: 'Dungeons', key: 'd', items: ['Suthorn Ruins', 'Jabul Ruins', 'Gerudo Sanctum', 'Faron Temple', 'Eldin Temple', 'Lanayru Temple'] },
      { name: 'The end', key: 'e', items: ['Stilled Hyrule Castle', 'Null beaten'] }],
      note: 'Bosses and the Still World rifts are not written yet.' }
  }
};
})();

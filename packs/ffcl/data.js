// Final Fantasy Checklists: the Final Fantasy games the app doesn't play, as lists to tick by hand. GPL-3.0-or-later.
// Written by hand from general knowledge of the games (names as the English releases give them); nothing is copied
// from the games or from wikis. Each section's key starts the tick keys (key + number), saved per game.
(function () {
'use strict';
window.FFCL = {
  GAMES: {
    1: { title: 'Crystal Chronicles', short: 'Crystal Chronicles', sections: [
      { name: 'Dungeons', key: 'd', items: ['River Belle Path', 'Mushroom Forest', 'Mine of Cathuriges', 'Goblin Wall', 'Moschet Manor',
        'Tida', 'Veo Lu Sluice', 'Selepation Cave', "Daemon's Court", 'Conall Curach', 'Kilanda', 'Rebena Te Ra', 'Lynari Desert'] },
      { name: 'The end', key: 'e', items: ['Mount Vellenge', 'Meteor Parasite beaten', 'Raem beaten'] }],
      note: 'Each year the chalice needs three drops of myrrh. Bosses and the artifacts are not written yet.' },
    2: { title: 'The Crystal Bearers', short: 'Crystal Bearers', sections: [
      { name: 'People met', key: 'p', items: ['Layle', 'Keiss', 'Belle', 'Amidatelion', 'Althea', 'Jegran', 'Blaze'] }],
      note: 'The story chapters, medals and the places are not written yet.' },
    3: { title: 'Final Fantasy X', short: 'FF X', sections: [
      { name: 'The story', key: 's', items: ['Zanarkand', 'Besaid', 'Kilika', 'Luca', "Mi'ihen Highroad", 'Mushroom Rock Road', 'Djose',
        'Moonflow', 'Guadosalam', 'Thunder Plains', 'Macalania', 'Bikanel', 'Bevelle', 'Calm Lands', 'Mt. Gagazet', 'Zanarkand Ruins', 'Inside Sin'] },
      { name: 'Aeons', key: 'a', items: ['Valefor (Besaid)', 'Ifrit (Kilika)', 'Ixion (Djose)', 'Shiva (Macalania)', 'Bahamut (Bevelle)',
        'Yojimbo', 'Anima', 'The Magus Sisters'] },
      { name: 'Celestial weapons', key: 'w', items: ['Caladbolg (Tidus)', 'Nirvana (Yuna)', 'World Champion (Wakka)', 'Onion Knight (Lulu)',
        'Spirit Lance (Kimahri)', 'Masamune (Auron)', 'Godhand (Rikku)'] }] },
    4: { title: 'Final Fantasy X-2', short: 'FF X-2', sections: [
      { name: 'Chapters', key: 'c', items: ['Chapter 1', 'Chapter 2', 'Chapter 3', 'Chapter 4', 'Chapter 5'] },
      { name: 'Dresspheres', key: 'r', items: ['Gunner', 'Gun Mage', 'Alchemist', 'Warrior', 'Samurai', 'Dark Knight', 'Berserker',
        'Songstress', 'Thief', 'Trainer', 'Lady Luck', 'Mascot', 'Black Mage', 'White Mage'] },
      { name: 'The end', key: 'e', items: ['Story finished', '100% complete'] }] },
    5: { title: 'Final Fantasy XII', short: 'FF XII', sections: [
      { name: 'Espers', key: 'a', items: ['Belias', 'Mateus', 'Adrammelech', 'Zalera', 'Cúchulainn', 'Zeromus', 'Exodus', 'Chaos',
        'Ultima', 'Shemhazai', 'Hashmal', 'Famfrit', 'Zodiark'] },
      { name: 'Jobs (The Zodiac Age)', key: 'j', items: ['White Mage', 'Uhlan', 'Machinist', 'Red Battlemage', 'Knight', 'Monk',
        'Time Battlemage', 'Foebreaker', 'Archer', 'Black Mage', 'Bushi', 'Shikari'] }],
      note: 'The story path, hunts and the Trial Mode stages are not written yet.' },
    6: { title: 'Final Fantasy XIII', short: 'FF XIII', sections: [
      { name: 'Chapters', key: 'c', items: ['Chapter 1', 'Chapter 2', 'Chapter 3', 'Chapter 4', 'Chapter 5', 'Chapter 6', 'Chapter 7',
        'Chapter 8', 'Chapter 9', 'Chapter 10', 'Chapter 11', 'Chapter 12', 'Chapter 13'] },
      { name: 'Eidolons', key: 'a', items: ['Odin (Lightning)', 'Shiva (Snow)', 'Brynhildr (Sazh)', 'Bahamut (Fang)', 'Alexander (Hope)',
        'Hecatoncheir (Vanille)'] }],
      note: "The Cie'th Stone missions are not listed one by one." },
    7: { title: 'Final Fantasy XIII-2', short: 'FF XIII-2', sections: [
      { name: 'Places', key: 'p', items: ['Valhalla', 'Bresha Ruins', 'Yaschas Massif', 'Oerba', 'Sunleth Waterscape', 'Augusta Tower',
        'Archylte Steppe', 'Academia', 'Vile Peaks', 'Void Beyond'] },
      { name: 'The end', key: 'e', items: ['Caius beaten'] }],
      note: 'The eras by year, the fragments and the paradox endings are not listed one by one.' },
    8: { title: 'Lightning Returns', short: 'Lightning Returns', sections: [
      { name: 'Areas', key: 'a', items: ['Luxerion', 'Yusnaan', 'The Wildlands', 'The Dead Dunes'] },
      { name: 'The end', key: 'e', items: ['The final day', 'The last battle'] }],
      note: 'The main quests and side quests are not listed one by one.' },
    9: { title: 'Final Fantasy Type-0 HD', short: 'Type-0 HD', sections: [
      { name: 'Chapters', key: 'c', items: ['Chapter 1', 'Chapter 2', 'Chapter 3', 'Chapter 4', 'Chapter 5', 'Chapter 6', 'Chapter 7', 'Chapter 8'] },
      { name: 'Class Zero', key: 'z', items: ['Ace', 'Deuce', 'Trey', 'Cater', 'Cinque', 'Sice', 'Seven', 'Eight', 'Nine', 'Jack',
        'Queen', 'King', 'Machina', 'Rem'] }] },
    10: { title: 'Final Fantasy XV', short: 'FF XV', sections: [
      { name: 'Chapters', key: 'c', items: ['Chapter 1', 'Chapter 2', 'Chapter 3', 'Chapter 4', 'Chapter 5', 'Chapter 6', 'Chapter 7',
        'Chapter 8', 'Chapter 9', 'Chapter 10', 'Chapter 11', 'Chapter 12', 'Chapter 13', 'Chapter 14', 'Chapter 15'] },
      { name: 'Astrals', key: 'a', items: ['Titan', 'Ramuh', 'Leviathan', 'Shiva', 'Bahamut'] },
      { name: 'Episodes', key: 'x', items: ['Episode Gladiolus', 'Episode Prompto', 'Episode Ignis', 'Episode Ardyn'] }],
      note: 'The Royal Arms, dungeons and hunts are not written yet.' },
    11: { title: 'Final Fantasy VII Remake', short: 'VII Remake', sections: [
      { name: 'Chapters', key: 'c', items: ['Chapter 1', 'Chapter 2', 'Chapter 3', 'Chapter 4', 'Chapter 5', 'Chapter 6', 'Chapter 7',
        'Chapter 8', 'Chapter 9', 'Chapter 10', 'Chapter 11', 'Chapter 12', 'Chapter 13', 'Chapter 14', 'Chapter 15', 'Chapter 16',
        'Chapter 17', 'Chapter 18'] },
      { name: 'Extras', key: 'x', items: ['Hard mode finished', 'INTERmission (Yuffie, Intergrade)'] }],
      note: 'Summons, Combat Simulator battles and side quests are not written yet.' },
    12: { title: 'Final Fantasy XVI', short: 'FF XVI', sections: [
      { name: 'Eikons gained', key: 'a', items: ['Phoenix', 'Garuda', 'Titan', 'Ramuh', 'Shiva', 'Odin', 'Bahamut'] },
      { name: 'Downloadable content', key: 'x', items: ['Echoes of the Fallen', 'The Rising Tide'] }],
      note: 'The story, the hunts and side quests are not written yet.' },
    13: { title: 'Final Fantasy VII Rebirth', short: 'VII Rebirth', sections: [
      { name: 'Chapters', key: 'c', items: ['Chapter 1', 'Chapter 2', 'Chapter 3', 'Chapter 4', 'Chapter 5', 'Chapter 6', 'Chapter 7',
        'Chapter 8', 'Chapter 9', 'Chapter 10', 'Chapter 11', 'Chapter 12', 'Chapter 13', 'Chapter 14'] },
      { name: 'Regions', key: 'r', items: ['Grasslands', 'Junon', 'Corel', 'Gongaga', 'Cosmo Canyon', 'Nibel', 'Meridian'] }],
      note: 'Summons, side quests, Queen\'s Blood and the minigames are not written yet.' }
  }
};
})();

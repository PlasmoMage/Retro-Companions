// Metroid Checklists: the Metroid games the app doesn't play, as lists to tick by hand. GPL-3.0-or-later.
// Written by hand from general knowledge of the games (names as the English releases give them); nothing is copied
// from the games or from wikis. Each section's key starts the tick keys (key + number), saved per game.
(function () {
'use strict';
var PRIME = [
  { name: 'Areas', key: 'a', items: ['Frigate Orpheon', 'Tallon Overworld', 'Chozo Ruins', 'Magmoor Caverns', 'Phendrana Drifts',
    'Phazon Mines', 'Impact Crater'] },
  { name: 'Bosses', key: 'b', items: ['Parasite Queen', 'Incinerator Drone', 'Flaahgra', 'Thardus', 'Omega Pirate', 'Meta Ridley', 'Metroid Prime'] },
  { name: 'Chozo Artifacts', key: 'c', items: ['Truth', 'Strength', 'Elder', 'Wild', 'Lifegiver', 'Warrior', 'Chozo', 'Nature', 'Sun',
    'World', 'Spirit', 'Newborn'] },
  { name: 'Beams', key: 'w', items: ['Charge Beam', 'Wave Beam', 'Ice Beam', 'Plasma Beam', 'Super Missile', 'Wavebuster', 'Ice Spreader',
    'Flamethrower'] },
  { name: 'Visors and suits', key: 'v', items: ['Scan Visor', 'Thermal Visor', 'X-Ray Visor', 'Varia Suit', 'Gravity Suit', 'Phazon Suit'] },
  { name: 'Morph Ball and moves', key: 'm', items: ['Morph Ball', 'Morph Ball Bomb', 'Boost Ball', 'Spider Ball', 'Power Bomb',
    'Space Jump Boots', 'Grapple Beam'] }];
window.MTCL = {
  GAMES: {
    1: { title: 'Metroid Prime', short: 'Prime', sections: PRIME,
      note: 'Energy Tanks, missile expansions and scans are not listed one by one.' },
    2: { title: 'Metroid Prime 2: Echoes', short: 'Prime 2', sections: [
      { name: 'Areas', key: 'a', items: ['Temple Grounds', 'Great Temple', 'Agon Wastes', 'Torvus Bog', 'Sanctuary Fortress', 'Sky Temple'] },
      { name: 'Energy restored', key: 'e', items: ['Agon Wastes', 'Torvus Bog', 'Sanctuary Fortress'] },
      { name: 'Bosses', key: 'b', items: ['Amorbis', 'Chykka', 'Quadraxis', 'Emperor Ing'] },
      { name: 'Sky Temple Keys', key: 'k', items: ['Key 1', 'Key 2', 'Key 3', 'Key 4', 'Key 5', 'Key 6', 'Key 7', 'Key 8', 'Key 9'] },
      { name: 'Beams', key: 'w', items: ['Dark Beam', 'Light Beam', 'Annihilator Beam', 'Seeker Launcher', 'Super Missile', 'Darkburst',
        'Sunburst', 'Sonic Boom'] },
      { name: 'Visors, suits and moves', key: 'v', items: ['Dark Visor', 'Echo Visor', 'Dark Suit', 'Light Suit', 'Boost Ball', 'Spider Ball',
        'Power Bomb', 'Space Jump Boots', 'Gravity Boost', 'Grapple Beam', 'Screw Attack'] }],
      note: 'The guardians and Dark Samus\u2019s appearances are not listed one by one.' },
    3: { title: 'Metroid Prime 3: Corruption', short: 'Prime 3', sections: [
      { name: 'Places', key: 'a', items: ['G.F.S. Olympus', 'Norion', 'Bryyo', 'SkyTown, Elysia', 'G.F.S. Valhalla', 'Pirate Homeworld', 'Phaaze'] },
      { name: 'Bosses', key: 'b', items: ['Meta Ridley', 'Rundas', 'Mogenar', 'Ghor', 'Helios', 'Gandrayda', 'Omega Ridley', 'Dark Samus'] },
      { name: 'Leviathan Seeds destroyed', key: 's', items: ['Bryyo', 'Elysia', 'Pirate Homeworld'] }],
      note: 'Items, Energy Cells and credits are not written yet.' },
    4: { title: 'Metroid: Other M', short: 'Other M', sections: [
      { name: 'Sectors of the Bottle Ship', key: 'a', items: ['Main Sector', 'Sector 1 (Biosphere)', 'Sector 2 (Cryosphere)', 'Sector 3 (Pyrosphere)'] },
      { name: 'Authorized', key: 'w', items: ['Ice Beam', 'Wave Beam', 'Spazer', 'Plasma Beam', 'Diffusion Beam', 'Super Missiles', 'Seeker Missiles',
        'Power Bombs', 'Varia Feature', 'Gravity Feature', 'Grapple Beam', 'Space Jump', 'Speed Booster', 'Screw Attack'] },
      { name: 'Bosses', key: 'b', items: ['Nightmare', 'Ridley', 'Queen Metroid', 'Phantoon (after the ending)'] }],
      note: 'The other bosses and the expansions are not written yet.' },
    5: { title: 'Metroid Prime: Federation Force', short: 'Federation Force', sections: [
      { name: 'Planets of the Bermuda System', key: 'a', items: ['Excelcion', 'Bion', 'Talvania'] },
      { name: 'The end', key: 'e', items: ['Story finished'] }],
      note: 'Missions and medals are not written yet.' },
    6: { title: 'Metroid: Samus Returns', short: 'Samus Returns', sections: [
      { name: 'Areas', key: 'a', items: ['Surface', 'Area 1', 'Area 2', 'Area 3', 'Area 4', 'Area 5', 'Area 6', 'Area 7', 'Area 8'] },
      { name: 'Aeion abilities', key: 'x', items: ['Scan Pulse', 'Lightning Armor', 'Beam Burst', 'Phase Drift'] },
      { name: 'Bosses', key: 'b', items: ['Arachnus', 'Diggernaut', 'Queen Metroid', 'Ridley'] }],
      note: 'The Metroids of each area and the expansions are not listed one by one.' },
    7: { title: 'Metroid Dread', short: 'Dread', sections: [
      { name: 'Areas of ZDR', key: 'a', items: ['Artaria', 'Cataris', 'Dairon', 'Burenia', 'Ghavoran', 'Elun', 'Ferenia', 'Hanubia', 'Itorash'] },
      { name: 'Bosses', key: 'b', items: ['Corpius', 'Kraid', 'Drogyga', 'Experiment No. Z-57', 'Escue', 'Golzuna', 'Raven Beak'] },
      { name: 'E.M.M.I. destroyed', key: 'm', items: ['1', '2', '3', '4', '5', '6', '7'] }],
      note: 'Items and expansions are not written yet.' },
    8: { title: 'Metroid Prime Remastered', short: 'Prime Remastered', sections: PRIME,
      note: 'The same game as Metroid Prime; energy tanks, expansions and scans are not listed one by one.' },
    9: { title: 'Metroid Prime 4: Beyond', short: 'Prime 4', sections: [
      { name: 'The end', key: 'e', items: ['Story finished'] }],
      note: 'Only the ending for now: the rest is to be written.' }
  }
};
})();

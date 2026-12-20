// Mega Man Checklists: the games the app doesn't play, as lists to tick by hand. GPL-3.0-or-later.
// Written by hand from general knowledge of the games (boss and weapon names as the English releases give them); nothing
// is copied from the games or from wikis. Each section's key starts the tick keys (key + number), saved per game.
(function () {
'use strict';
function rm(pairs) { return pairs.map(function (p) { return p[0] + ' \u2014 ' + p[1]; }); }
window.MMCL = {
  GAMES: {
    1: { title: 'Mega Man 9', short: 'MM9', sections: [
      { name: 'Robot Masters (and their weapon)', key: 'b', items: rm([
        ['Concrete Man', 'Concrete Shot'], ['Tornado Man', 'Tornado Blow'], ['Splash Woman', 'Laser Trident'],
        ['Plug Man', 'Plug Ball'], ['Jewel Man', 'Jewel Satellite'], ['Hornet Man', 'Hornet Chaser'],
        ['Magma Man', 'Magma Bazooka'], ['Galaxy Man', 'Black Hole Bomb']]) },
      { name: 'The end', key: 'e', items: ['Dr. Wily beaten'] }] },
    2: { title: 'Mega Man 10', short: 'MM10', sections: [
      { name: 'Robot Masters (and their weapon)', key: 'b', items: rm([
        ['Blade Man', 'Triple Blade'], ['Pump Man', 'Water Shield'], ['Commando Man', 'Commando Bomb'],
        ['Chill Man', 'Chill Spike'], ['Sheep Man', 'Thunder Wool'], ['Strike Man', 'Rebound Striker'],
        ['Nitro Man', 'Wheel Cutter'], ['Solar Man', 'Solar Blaze']]) },
      { name: 'The end', key: 'e', items: ['Dr. Wily beaten'] }] },
    3: { title: 'Mega Man 11', short: 'MM11', sections: [
      { name: 'Robot Masters (and their weapon)', key: 'b', items: rm([
        ['Block Man', 'Block Dropper'], ['Fuse Man', 'Scramble Thunder'], ['Blast Man', 'Chain Blast'],
        ['Acid Man', 'Acid Barrier'], ['Tundra Man', 'Tundra Storm'], ['Torch Man', 'Blazing Torch'],
        ['Impact Man', 'Pile Driver'], ['Bounce Man', 'Bounce Ball']]) },
      { name: 'The end', key: 'e', items: ['Dr. Wily beaten'] }] },
    4: { title: 'Mega Man X7', short: 'X7', sections: [
      { name: 'Mavericks', key: 'b', items: ['Flame Hyenard', 'Wind Crowrang', 'Ride Boarski', 'Snipe Anteator',
        'Vanishing Gungaroo', 'Tornado Tonion', 'Splash Warfly', 'Soldier Stonekong'] },
      { name: 'The end', key: 'e', items: ['Red beaten', 'Sigma beaten'] }] },
    5: { title: 'Mega Man X8', short: 'X8', sections: [
      { name: 'Mavericks', key: 'b', items: ['Gigabolt Man-O\u2019-War', 'Optic Sunflower', 'Earthrock Trilobyte',
        'Burn Rooster', 'Avalanche Yeti', 'Bamboo Pandamonium', 'Dark Mantis', 'Gravity Antonion'] },
      { name: 'The end', key: 'e', items: ['Sigma beaten', 'Lumine beaten'] }] },
    6: { title: 'Mega Man X: Command Mission', short: 'Command Mission', sections: [
      { name: 'Party', key: 'p', items: ['X', 'Zero', 'Axl', 'Spider', 'Massimo', 'Marino', 'Cinnamon'] },
      { name: 'The end', key: 'e', items: ['Story cleared'] }] },
    7: { title: 'Mega Man Battle Network: Network Transmission', short: 'Network Transmission', sections: [
      { name: 'The end', key: 'e', items: ['Story cleared'] }],
      note: 'Only the story is listed for now: its Navis and chips are not written yet.' }
  }
};
})();

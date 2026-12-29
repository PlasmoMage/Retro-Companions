(function () {
// Metroid pack (Metroid Companion): the pages. GPL-3.0-or-later. Two layouts, after the user's concept images:
// - Suit Diagnostics (Metroid, Metroid II, Super Metroid, Zero Mission, Prime Hunters, Prime Pinball, Metroid Prime): VITALS (energy,
//   the tanks, ammo), EQUIPMENT (beam, suit and mobility beside a suit diagram drawn in CSS, and a card for the picked
//   item), PICKUPS (tanks and expansions found, from the capacities the game keeps; Super Metroid's major items by area,
//   lit from the game; Hunters' artifacts by area) and LOG (bosses and other lists ticked by hand, tips).
// - Sector Command (Metroid Fusion): SECTORS (the Main Deck and its six sectors; the one Samus is in read live, tap another to read about it), BRIEFING (the
//   bosses in order as the main and next task, done when ticked or when the ability they leave is installed), SUIT LOG
//   (abilities installed, read live, and still to come; the security level, read live) and LOG.
// What is read live is in data.js (MT). Tick keys are as before, so earlier ticks carry over.
'use strict';
var S = window.SHELL, esc = S.esc, store = S.store;
var gameId = 0, G = null, live = null, lay = 'diag';
var cat = 'beam', pick = {}, area = 0, logTab = 'in';

// ------------------------------------------------------------------ hand-written: what each piece of equipment does
var DESC = {
  'Morph Ball': 'Curl up into a ball to roll through narrow tunnels.',
  'Bombs': 'Lay bombs as a ball: they break blocks and lift Samus in a bomb jump.',
  'Spring Ball': 'Jump while rolled up as a ball.',
  'Spider Ball': 'Cling to walls and ceilings while rolled up.',
  'High Jump Boots': 'Jump much higher.', 'Hi-Jump': 'Jump much higher.',
  'Speed Booster': 'Run long enough to reach full speed and smash through blocks and enemies.',
  'Space Jump': 'Spin-jump again in mid-air, as often as you like.',
  'Screw Attack': 'A spin jump that cuts through enemies.',
  'Varia': 'Heat protection, and less damage taken.', 'Varia Suit': 'Heat protection, and less damage taken.',
  'Gravity Suit': 'Moves freely in water and lava, and takes even less damage.',
  'Grapple Beam': 'Latch on to grapple blocks and swing across gaps.',
  'X-Ray Scope': 'Shows hidden blocks and passages through the walls.',
  'Power Grip': 'Hang from ledges and climb up.',
  'Power Beam': 'The arm cannon\u2019s basic shot.',
  'Charge Beam': 'Hold the button to charge a stronger shot.',
  'Long Beam': 'Shots reach across the whole screen.',
  'Ice Beam': 'Shots freeze enemies, which can then be stood on.',
  'Wave Beam': 'Shots pass through walls.',
  'Spazer': 'Fires three shots side by side.', 'Wide Beam': 'Fires three shots side by side.',
  'Plasma Beam': 'Shots pierce through enemies.',
  'Volt Driver': 'Fires bolts of electricity; charged, a shock that spreads.',
  'Battlehammer': 'Explosive shots that fall in an arc.',
  'Imperialist': 'A long-range beam, sharpest when zoomed in.',
  'Judicator': 'Freezing shots that bounce off walls.',
  'Magmaul': 'Fiery shots that bounce along the ground.',
  'Shock Coil': 'A short-range stream that drains the target.',
  'Omega Cannon': 'One overwhelming shot.',
  'Missiles': 'Explosive shots for doors and tough enemies.', 'Super Missiles': 'Stronger missiles for doors that missiles can\u2019t open.',
  'Ice Missiles': 'Missiles that freeze.', 'Diffusion Missiles': 'Charged missiles that burst outwards.',
  'Power Bombs': 'A bomb that fills the screen.',
  'Combat Visor': 'The visor\u2019s everyday view: energy, ammo, the radar and the target lock.',
  'Scan Visor': 'Scan creatures, objects and writings to learn about them and fill in the Log Book.',
  'Thermal Visor': 'See by heat: warm enemies and machines stand out in the dark.',
  'X-Ray Visor': 'See through walls and spot what is invisible.',
  'Power Suit': 'Samus\u2019s armour as she starts.',
  'Phazon Suit': 'Protection from blue Phazon, and less damage taken.',
  'Morph Ball Bomb': 'Lay bombs as a ball: they break weak walls and lift Samus in a bomb jump.',
  'Boost Ball': 'Charge up as a ball and dash forward, up half-pipes and through obstacles.',
  'Power Bomb': 'A ball bomb that breaks what nothing else can.',
  'Space Jump Boots': 'Jump a second time in mid-air.',
  'Nova Beam': 'A beam that pierces Phazite and, with the X-Ray Visor, hits what hides behind it.',
  'Charge Upgrade': 'Hold the button to charge a stronger shot.',
  'Ice Missile': 'Missiles that freeze.', 'Seeker Missile': 'Charge to lock on to up to five targets for a volley of missiles.',
  'Command Visor': 'Call and direct the gunship from the ground.',
  'Grapple Lasso': 'Latch on and pull: shields off enemies, covers off machines.',
  'Grapple Swing': 'Swing from grapple points across gaps.',
  'Grapple Voltage': 'Feed energy into a target through the grapple, or drain it out.',
  'Hyper Missile': 'Phazon missiles in Hypermode.', 'Hyper Ball': 'A Phazon burst from the Morph Ball in Hypermode.',
  'Hyper Grapple': 'Grapple Voltage that drains Phazon out of enemies.',
  'Ship Grapple': 'Lets the gunship lift and carry heavy objects.', 'Ship Missile Launcher': 'Lets the gunship bomb targets on the ground.',
  'Dark Beam': 'Shots of dark energy that spend Dark Ammo; charged, they hold a target in place.',
  'Light Beam': 'Fast shots of light energy that spend Light Ammo and burn what they hit.',
  'Annihilator Beam': 'Sound-based shots that home in and spend both kinds of ammo.',
  'Missile Launcher': 'Explosive shots for doors, shields and tough enemies.',
  'Super Missile': 'A Power Beam Charge Combo: one heavy missile.',
  'Seeker Missile Launcher': 'Charge to lock on to up to five targets for a volley of missiles.',
  'Darkburst': 'The Dark Beam\u2019s Charge Combo: a shot that pulls enemies out of the world.',
  'Sunburst': 'The Light Beam\u2019s Charge Combo: a slow, burning sphere of light.',
  'Sonic Boom': 'The Annihilator Beam\u2019s Charge Combo: an instant blast at the target.',
  'Dark Visor': 'See things from the other dimension: hidden enemies and objects.',
  'Echo Visor': 'See sound: cloaked enemies and sonic locks show up.',
  'Dark Suit': 'Halves the drain of the dark world\u2019s air.',
  'Light Suit': 'Full protection from the dark world\u2019s air; light beams carry Samus.',
  'Gravity Boost': 'Move freely underwater, and thrust upward from a jump there.',
  'Energy Transfer Module': 'Lets Samus carry energy from one place to another to power machines.'
};
function category(n) {
  if (/Grapple/.test(n)) return 'move';
  if (/Beam|burst|Sonic Boom|Spazer|Volt|Battlehammer|Imperialist|Judicator|Magmaul|Shock Coil|Omega/.test(n)) return 'beam';
  if (/Suit|^Varia/.test(n)) return 'suit';
  if (/Visor/.test(n)) return 'visor';
  if (/Missile/.test(n)) return 'arms';
  return 'move';
}
var CATS = { beam: 'BEAM', suit: 'SUIT', visor: 'VISOR', move: 'MOBILITY' };   // VISOR shows only when the game has visors

// ------------------------------------------------------------------ pickups: tanks and expansions found, from capacities
// Totals and the size of each expansion are game facts written by hand; the counts come from what the game keeps.
function found(L) {
  if (!L || !L.ok || L.score != null) return [];
  var am = {}; (L.ammo || []).forEach(function (a) { am[a.n] = a; });
  var cap = function (n) { return am[n] && am[n].max != null ? am[n].max : 0; };
  switch (gameId) {
    case 1: return [['Energy Tanks', Math.max(L.etFound, L.tanks), 8, 'Samus holds six at most'], ['Missile Tanks', L.mtFound, 21]];
    case 2: return [['Energy Tanks', L.tanks, 5]];
    case 3: return [['Energy Tanks', L.tanks, 14], ['Reserve Tanks', (L.reserve || 0) / 100, 4], ['Missile Expansions', cap('Missiles') / 5, 46],
      ['Super Missile Expansions', cap('Super Missiles') / 5, 10], ['Power Bomb Expansions', cap('Power Bombs') / 5, 10]];
    case 4: return [['Energy Tanks', L.tanks, 20]];
    case 5: return [['Energy Tanks', L.tanks, 12], ['Missile Tanks', cap('Missiles') / 5, 50], ['Super Missile Tanks', cap('Super Missiles') / 2, 15],
      ['Power Bomb Tanks', cap('Power Bombs') / 2, 9]];
    case 6: return [['Energy Tanks', L.tanks, null], ['Artifacts', L.art || 0, 24]];
    case 8: return [['Energy Tanks', L.tanks, 14], ['Missile Expansions', Math.max(0, cap('Missiles') - 5) / 5, 49],
      ['Power Bomb Expansions', Math.max(0, cap('Power Bombs') - 4), 4]];
    case 10: return [['Energy Tanks', L.tanks, 14], ['Missile Expansions', Math.max(0, L.missileCap - 5 - (L.seeker ? 5 : 0)) / 5, 49],
      ['Sky Temple Keys', L.keys.sky, 9], ['Dark Agon Temple Keys', L.keys.agon, 3], ['Dark Torvus Temple Keys', L.keys.torvus, 3],
      ['Ing Hive Temple Keys', L.keys.hive, 3], ['Items', L.items, 100, 'percent']];
    case 9: return [['Energy Tanks', L.tanks, 14], ['Energy Cells', (L.ammo.filter(function (a) { return a.n === 'Energy Cells'; })[0] || { v: 0 }).v, 9]];
  }
  return [];
}
// Super Metroid's sixteen major items by the area they are found in (hand-written), lit from the game.
var SM_AREAS = [
  ['Crateria', ['Bombs']],
  ['Brinstar', ['Morph Ball', 'Charge Beam', 'Spazer', 'Varia Suit', 'X-Ray Scope']],
  ['Norfair', ['High Jump Boots', 'Speed Booster', 'Ice Beam', 'Wave Beam', 'Grapple Beam', 'Screw Attack']],
  ['Wrecked Ship', ['Gravity Suit']],
  ['Maridia', ['Space Jump', 'Spring Ball', 'Plasma Beam']]];

// ------------------------------------------------------------------ Fusion (Sector Command)
var SECTORS = [['MAIN DECK', 'Main Deck', 'The station\u2019s hub: the Navigation Rooms, the docking bay and the elevators to every sector.'],
  ['SRX', 'Sector 1', 'A copy of SR388\u2019s surface: rock, caves and old Chozo ruins.'],
  ['TRO', 'Sector 2', 'A tropical jungle, wet and overgrown.'],
  ['PYR', 'Sector 3', 'The pyrosphere: heat and lava; Samus needs protection to stay long.'],
  ['AQA', 'Sector 4', 'The aquarium: much of it underwater.'],
  ['ARC', 'Sector 5', 'The arctic: ice and deep cold.'],
  ['NOC', 'Sector 6', 'The nocturnal sector: dark, lit by little more than Samus\u2019s shots.']];
// The bosses in order (data.js, ticks b2N), and the ability each one leaves when Samus absorbs its Core-X.
var MF_REWARD = { 'Arachnus': 'Morph Ball', 'Charge Core-X': 'Charge Beam', 'Zazabi': 'Hi-Jump', 'Serris': 'Speed Booster',
  'Mega Core-X': 'Varia Suit', 'Wide Core-X': 'Wide Beam', 'Yakuza': 'Space Jump', 'Nightmare': 'Gravity Suit', 'Neo-Ridley': 'Screw Attack' };
var LOCKS = ['Level 0', 'Level 1 (blue)', 'Level 2 (green)', 'Level 3 (yellow)', 'Level 4 (red)'];

// ------------------------------------------------------------------ small pieces
function all(L) {                                      // every piece of equipment the game reports, as {n, on, off}
  var out = [];
  (L.groups || [['', L.items], ['', L.beams]]).forEach(function (g) { if (g[1] && g[0] !== 'Artifacts') out = out.concat(g[1]); });
  return out;
}
function has(L, n) { return all(L).some(function (x) { return x.n === n && x.on; }); }
function hatch() { return '<i class="thatch"></i>'; }
function head(t, extra) { return '<div class="thead"><b>' + esc(t) + '</b>' + hatch() + (extra ? '<span class="tr">' + extra + '</span>' : '') + '</div>'; }
function icon(n) {
  var k = /Super Missile/.test(n) ? 'super' : /Missile/.test(n) ? 'missile' : /Power Bomb/.test(n) ? 'pb' : /Universal/.test(n) ? 'ua' :
    /Metroid/.test(n) ? 'metroid' : /Ball/.test(n) ? 'pb' : 'diamond';
  return '<i class="tico tico-' + k + '"></i>';
}
function waiting() { return '<div class="card"><div class="tbig">Waiting for Samus</div><div class="dim">Start or continue a game: this page fills in as soon as you are playing.</div></div>'; }
function cells(n, on, max) {
  var h = ''; for (var i = 0; i < Math.max(n, max || 0); i++) h += '<i class="tcell' + (i < on ? ' on' : i < n ? '' : ' none') + '"></i>';
  return '<span class="tcells">' + h + '</span>';
}
function ticks(title, key, list) {
  var h = '<h3>' + esc(title) + ' <span class="tr">' + S.count(key, list.length) + ' / ' + list.length + '</span></h3><div class="ticks">';
  list.forEach(function (x, k) { h += S.tickBtn(key + (k + 1), x); });
  return h + '</div>';
}

// ------------------------------------------------------------------ VITALS
function vitals(L) {
  if (!L || !L.ok) return waiting();
  if (L.score != null) {
    return '<div class="card tvit"><div class="tenergy">' + head('SCORE') + '<div class="tbignum">' + L.score.toLocaleString('en-US') + '</div>' +
      '<div class="tsub">BALLS LEFT AFTER THIS ONE</div>' + cells(Math.max(L.balls, 3), L.balls) + '</div></div>' + (G.liveNote ? '<div class="dim">' + esc(G.liveNote) + '</div>' : '');
  }
  var h = '<div class="card tvit"><div class="tenergy">' + head('ENERGY') +
    '<div class="tbignum">' + L.energy + '<small> / 99</small></div>' +
    '<div class="tsub">ENERGY TANKS' + (L.max ? ' <span>' + L.max + ' in all</span>' : '') + '</div>' + cells(L.tanks, L.full) +
    (L.reserve ? '<div class="tsub">RESERVE <span>' + L.reserve + '</span></div>' : '') + '</div><div class="tammo">';
  L.ammo.forEach(function (a) {
    h += '<div class="tammorow">' + icon(a.n) + '<span class="tn">' + esc(a.n) + '</span><b>' + a.v + (a.max != null ? ' / ' + a.max : '') + '</b></div>';
  });
  if (L.metroids != null) h += '<div class="tammorow">' + icon('Metroid') + '<span class="tn">Metroids left</span><b>' + L.metroids + '</b></div>';
  if (!L.ammo.length && L.metroids == null) h += '<div class="dim">No missiles yet.</div>';
  h += '</div></div>';
  if (G.liveNote) h += '<div class="dim">' + esc(G.liveNote) + '</div>';
  return h;
}

// ------------------------------------------------------------------ EQUIPMENT
// The figure (an original armoured explorer, not a game's art): each part names the categories that light it.
var FIG = [['neck', 'suit'], ['torso', 'suit'], ['plate-l', 'suit'], ['plate-r', 'suit'], ['hips', 'suit'], ['chest', 'suit visor beam move'], ['arm-l', 'suit'], ['fore-l', 'suit'], ['hand-l', 'suit'], ['arm-r', 'suit'], ['fore-r', 'beam'], ['tip-r', 'beam'], ['thigh-l', 'move'], ['thigh-r', 'move'], ['knee-l', 'move'], ['knee-r', 'move'], ['shin-l', 'move'], ['shin-r', 'move'], ['boot-l', 'move'], ['boot-r', 'move'], ['helm', 'visor'], ['visor', 'visor']];
function diagram(c) {                                 // the figure as a hologram; the picked category's parts light up
  var h = '<div class="tsd"><i class="tring"></i>';
  FIG.forEach(function (p) { h += '<i class="tf-' + p[0] + (p[1].split(' ').indexOf(c) >= 0 ? ' lit' : '') + '"></i>'; });
  return h + '</div>';
}
function equipment(L) {
  if (!L || !L.ok) return waiting();
  var items = all(L), weapons = gameId === 6;
  if (weapons) items = [{ n: 'Power Beam', on: true }, { n: 'Missiles', on: true }].concat(items);
  var cats = weapons ? { beam: 'WEAPONS' } : {};
  if (!weapons) Object.keys(CATS).forEach(function (c) { if (c !== 'visor' || items.some(function (x) { return category(x.n) === 'visor'; })) cats[c] = CATS[c]; });
  if (!cats[cat]) cat = 'beam';
  var list = items.filter(function (x) { return weapons || category(x.n) === cat; });
  var first = 0; list.some(function (x, i) { if (x.on) { first = i; return true; } return false; });
  var k = Math.min(pick[cat] != null ? pick[cat] : first, Math.max(0, list.length - 1)), it = list[k];
  var h = '<div class="card tequip"><div class="tcats">';
  Object.keys(cats).forEach(function (c) { h += '<button data-cat="' + c + '"' + (c === cat ? ' class="on"' : '') + '>' + cats[c] + '</button>'; });
  h += '</div>' + diagram(weapons ? 'beam' : cat) + '<div class="tdetail">';
  if (it) {
    var st = it.off ? 'SWITCHED OFF' : it.on ? 'ONLINE' : 'NOT YET';
    h += head(it.n.toUpperCase()) + '<div class="tdesc">' + esc(DESC[it.n] || '') + '</div>' +
      '<div class="tstat ' + (it.off ? 'off' : it.on ? 'on' : 'no') + '">' + icon(it.n) + '<b>' + st + '</b></div>';
  } else h += '<div class="dim">Nothing here in this game.</div>';
  h += '</div></div><div class="tchips">';
  list.forEach(function (x, i) {
    h += '<button data-pick="' + i + '" class="tpill' + (x.on ? ' got' : '') + (x.off ? ' off' : '') + (i === k ? ' on' : '') + '">' + esc(x.n) + '</button>';
  });
  h += '</div>';
  if (L.beamNote) h += '<div class="dim">' + esc(L.beamNote) + '</div>';
  if (items.some(function (x) { return x.off; })) h += '<div class="dim">' + esc(G.offNote || 'Switched off: collected but turned off on the pause screen.') + '</div>';
  return h;
}

// ------------------------------------------------------------------ PICKUPS
function pixmap(name, n) {                             // a little pixel emblem for an area (decoration, not the game's map)
  var hsh = 0; for (var i = 0; i < name.length; i++) hsh = (hsh * 31 + name.charCodeAt(i)) >>> 0;
  var h = '<span class="tpix">';
  for (var y = 0; y < 7; y++) for (var x = 0; x < 9; x++) {
    var d = Math.abs(x - 4) / 4.5 + Math.abs(y - 3) / 3.5, r = (hsh >> ((x * 7 + y * 3) % 29)) & 3;
    h += '<i' + (d < 1.05 - r * 0.12 || (x === 4 && y === 3) ? ' class="on' + (x === 4 && y === 3 ? ' me' : '') + '"' : '') + '></i>';
  }
  return h + '</span>';
}
function areaPanel(names, rows, unit) {                // area picker, the picked area's checklist and its count
  area = Math.min(area, names.length - 1);
  var r = rows[area], got = r.filter(function (x) { return x.on; }).length;
  var h = '<div class="card tpick"><div class="tareas">';
  names.forEach(function (n, i) { h += '<button data-area="' + i + '"' + (i === area ? ' class="on"' : '') + '>' + esc(n) + '</button>'; });
  h += '</div><div class="tmap">' + pixmap(names[area]) + '</div><div class="tlist">' + head(names[area].toUpperCase());
  r.forEach(function (x) { h += '<div class="trow' + (x.on ? ' on' : '') + '"><i class="tbox"></i>' + esc(x.n) + '</div>'; });
  h += '</div><div class="tmarked"><div class="tbignum">' + got + '<small> / ' + r.length + '</small></div><b>' + unit + '</b></div></div>';
  return h;
}
function pickups(L) {
  var h = '';
  if (gameId === 3 && L && L.ok) {
    h += areaPanel(SM_AREAS.map(function (a) { return a[0]; }), SM_AREAS.map(function (a) { return a[1].map(function (n) { return { n: n, on: has(L, n) }; }); }), 'FOUND');
  } else if (gameId === 6 && L && L.ok) {
    var art = (L.groups || []).filter(function (g) { return g[0] === 'Artifacts'; })[0];
    if (art) h += areaPanel(['Alinos', 'Celestial Archives', 'Vesper Defense Outpost', 'Arcterra'], [0, 1, 2, 3].map(function (k) {
      return [art[1][k * 2], art[1][k * 2 + 1]].map(function (x) { return { n: 'Octolith portal ' + x.n.replace(/^.*\((\d)\) (\d)\/3$/, '$1: $2 of 3 artifacts'), on: x.on }; });
    }), 'PORTALS OPEN');
  }
  if (G.places) h += '<div class="card">' + ticks(G.placesName || 'Areas reached', 'p', G.places) + '</div>';
  if (gameId === 7) (G.hand || []).forEach(function (x) { h += '<div class="card">' + ticks(x[0], x[1], x[2]) + '</div>'; });
  var f = found(L);
  if (f.length) {
    h += '<div class="card">' + head('PICKUPS FOUND', 'from the game');
    f.forEach(function (x) {
      var v = Math.max(0, Math.floor(x[1]));
      h += '<div class="tcount"><div class="t"><span>' + esc(x[0]) + (x[3] ? ' <small class="dim">(' + esc(x[3]) + ')</small>' : '') + '</span><b>' + v + (x[2] ? ' / ' + x[2] : '') + '</b></div>' +
        (x[2] ? '<i class="tmeter"><b style="width:' + Math.round(Math.min(1, v / x[2]) * 100) + '%"></b></i>' : '') + '</div>';
    });
    h += '<div class="dim">' + (gameId === 1 ? 'Counted from the list of what Samus has taken, which the game keeps for its password.' : gameId === 2 ? 'Energy Tanks as the game counts them.' : 'Counted from the capacities the game keeps' + (gameId === 3 ? ' (5 missiles, Super Missiles or Power Bombs to an expansion)' : gameId === 5 ? ' (5 missiles, 2 Super Missiles or 2 Power Bombs to a tank)' : gameId === 8 ? ' (5 missiles to an expansion after the launcher\u2019s 5; 1 Power Bomb to an expansion after the first 4; on the Frigate Orpheon, before Samus loses her gear, her 15 missiles count as 2)' : gameId === 10 ? ' (5 missiles to an expansion after the Missile Launcher\u2019s 5 and the Seeker Missile Launcher\u2019s 5); the keys and the Items percentage as the game keeps them' : '') + '.') + '</div></div>';
  } else if (!h) h = L && L.ok ? '<div class="dim">Nothing to count in this game.</div>' : waiting();
  return h;
}

// ------------------------------------------------------------------ LOG
function log() {
  var h = '<div class="dim">Tick these as you go: the game does not show them on its status bar.</div>' + (G.bosses.length ? ticks('Bosses', 'b', G.bosses) : '');
  if (gameId !== 7) (G.hand || []).forEach(function (x) { h += ticks(x[0], x[1], x[2]); });
  return h + '<h3>Tips</h3><ul class="ttips">' + G.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
}

// ------------------------------------------------------------------ Fusion: Sector Command
var sector = 0, here = -1;   // the sector shown, and the one Samus is in (read live; -1 until read)
function sync() { if (lay === 'command' && live && live.ok && live.sec >= 0 && live.sec !== here) { here = live.sec; sector = here; } }
function bossList() { return G.hand[0][2]; }
function bossDone(L, k) { var r = MF_REWARD[bossList()[k]]; return S.ticked('b2' + (k + 1)) || !!(r && L && L.ok && has(L, r)); }
function nextBoss(L) { var b = bossList(); for (var k = 0; k < b.length; k++) if (!bossDone(L, k)) return k; return -1; }
function task(k) { var b = bossList()[k], r = MF_REWARD[b]; return 'Find and defeat ' + b + (r ? ': it leaves the ' + r + '.' : /\.$/.test(b) ? '' : '.'); }
function sectors(L) {
  var h = '<div class="card tsec"><div class="thub">';
  var pos = [[130, 100], [72, 30], [188, 30], [232, 100], [188, 170], [72, 170], [28, 100]];   // px in a 260x200 box
  for (var i = 1; i < 7; i++) {
    var dx = pos[i][0] - 130, dy = pos[i][1] - 100;
    h += '<i class="tspoke" style="width:' + Math.round(Math.sqrt(dx * dx + dy * dy)) + 'px;transform:rotate(' + Math.round(Math.atan2(dy, dx) * 180 / Math.PI) + 'deg)"></i>';
  }
  SECTORS.forEach(function (s, i) {
    h += '<button data-sector="' + i + '" class="tnode' + (i === 0 ? ' hub' : '') + (i === sector ? ' on' : '') + (i === here ? ' here' : '') + '" style="left:' + pos[i][0] + 'px;top:' + pos[i][1] + 'px">' + (i ? i : 'MAIN') + '</button>';
  });
  var s = SECTORS[sector], k = nextBoss(L);
  h += '</div><div class="tdetail"><div class="ttag">' + (sector ? 'SECTOR ' + sector + ' / ' + s[0] : s[0]) + '</div>' +
    '<div class="tdesc">' + esc(s[2]) + '</div>' + head('MAIN TASK') + '<div class="tdesc">' + (k >= 0 ? esc(task(k)) : 'Every boss on the list is done.') + '</div>' +
    '<div class="dim">' + (here < 0 ? 'Waiting for the game.' : sector === here ? 'Samus is here (read from the game). Tap another sector to read about it.' :
      'Samus is in ' + (here ? 'Sector ' + here : 'the Main Deck') + ' (marked \u25B8).') + '</div></div></div>';
  return h;
}
function briefing(L) {
  var b = bossList(), k = nextBoss(L), at = here >= 0 ? here : sector, s = SECTORS[at];
  var h = '<div class="card tbrief"><div class="ttasks">';
  if (k >= 0) {
    h += '<div class="ttask main">' + hatch() + '<small>MAIN TASK</small><b>' + esc(task(k)) + '</b></div>';
    if (k + 1 < b.length) h += '<div class="ttask">' + hatch() + '<small>NEXT TASK</small><b>' + esc(task(k + 1)) + '</b></div>';
    h += S.tickBtn('b2' + (k + 1), 'Mark ' + b[k] + ' done');
  } else h += '<div class="ttask main"><small>MAIN TASK</small><b>Every boss on the list is done.</b></div>';
  h += '</div><div class="tsecbox"><b>' + (at ? 'SECTOR ' + at + ' /<br>' + s[0] : s[0]) + '</b>' + hatch() + '</div></div>';
  h += '<div class="card">' + head('MISSION', b.filter(function (n, i) { return bossDone(L, i); }).length + ' / ' + b.length) + '<div class="tmission">';
  b.forEach(function (n, i) { h += '<div class="trow' + (bossDone(L, i) ? ' on' : '') + (i === k ? ' cur' : '') + '"><i class="tbox"></i>' + esc(n) + (MF_REWARD[n] ? ' <span class="dim">\u2192 ' + esc(MF_REWARD[n]) + '</span>' : '') + '</div>'; });
  h += '</div><div class="dim">A boss counts as done once it is ticked or the ability it leaves is installed.</div></div>';
  return h;
}
function suitLog(L) {
  if (!L || !L.ok) return waiting();
  var items = all(L), list = items.filter(function (x) { return logTab === 'in' ? x.on : !x.on; });
  var lock = L.lock >= 0 ? L.lock : 0;
  var h = '<div class="card tslog"><div class="tlogl"><div class="tseg"><button data-log="in"' + (logTab === 'in' ? ' class="on"' : '') + '>INSTALLED</button>' +
    '<button data-log="up"' + (logTab === 'up' ? ' class="on"' : '') + '>UPCOMING</button></div><div class="tlogrows">';
  list.forEach(function (x) { h += '<div class="tlogrow">' + icon(x.n) + '<span>' + esc(x.n) + '</span><b>' + (x.on ? 'ONLINE' : 'OFFLINE') + '</b></div>'; });
  if (!list.length) h += '<div class="dim">' + (logTab === 'in' ? 'Nothing installed yet.' : 'Everything is installed.') + '</div>';
  h += '</div></div><div class="tlock"><small>CURRENT ACCESS /</small><b>LEVEL ' + lock + '</b><span class="dim">' + LOCKS[lock] + ' open</span></div></div>';
  h += '<div class="card">' + head('VITALS') + '<div class="tcount"><div class="t"><span>Energy</span><b>' + (L.energy + 100 * L.full) + ' / ' + L.max + '</b></div></div>' +
    '<div class="tcount"><div class="t"><span>Energy Tanks found</span><b>' + L.tanks + ' / 20</b></div></div>';
  L.ammo.forEach(function (a) { h += '<div class="tcount"><div class="t"><span>' + esc(a.n) + '</span><b>' + a.v + ' / ' + a.max + '</b></div></div>'; });
  h += '<div class="dim">Energy Tanks: the game\u2019s map counts 20. The security level is read from the game.</div></div>';
  return h;
}

window.PACK = {
  name: 'Metroid',
  pages: [{ id: 'status', label: 'VITALS', short: 'VIT' }, { id: 'equip', label: 'EQUIPMENT', short: 'EQ' },
    { id: 'pick', label: 'PICKUPS', short: 'PICK' }, { id: 'boss', label: 'LOG', short: 'LOG', icon: 'list' }],
  cover: {
    norom: 'Choose your Metroid ROM to begin: Metroid (NES), Metroid II: Return of Samus (Game Boy), Super Metroid (SNES), Metroid Fusion or Zero Mission (GBA), Metroid Prime Hunters or Metroid Prime Pinball (DS). USA versions.',
    badrom: 'That file is not one of the Metroid games this pack reads (USA versions).'
  },
  disclaimer: 'Fan-made and not affiliated with Nintendo. No game files are included: you use your own.',
  setGame: function (g) {
    gameId = g; G = MT.GAMES[g] || null; live = null; pick = {}; area = 0; cat = 'beam';
    if (!G) return null;
    lay = g === 4 ? 'command' : 'diag';
    sector = 0; here = -1;
    var tabs = lay === 'command' ? { status: { label: 'SECTORS', short: 'SEC' }, equip: { label: 'BRIEFING', short: 'BRF' }, pick: { label: 'SUIT LOG', short: 'SUIT' } }
      : g === 7 ? { equip: '', pick: { label: 'TABLES', short: 'TBL' } } : {};
    return { title: G.title, short: G.short, tabs: tabs, rail: lay === 'command', mood: lay === 'command' ? 'command' : '' };
  },
  update: function () {
    if (!G) return '';
    try { live = G.read(); } catch (e) { live = null; }
    sync();
    return lay === 'command' && here >= 0 ? (here ? 'Sector ' + here + ' / ' + SECTORS[here][0] : 'Main Deck') : '';
  },
  html: function (p) {
    if (!G) return '';
    sync();
    var h = lay === 'command' ? (p === 'status' ? sectors(live) : p === 'equip' ? briefing(live) : p === 'pick' ? suitLog(live) : p === 'boss' ? log() : '')
      : (p === 'status' ? vitals(live) : p === 'equip' ? equipment(live) : p === 'pick' ? pickups(live) : p === 'boss' ? log() : '');
    return '<div class="tg tg-' + lay + '">' + h + '</div>';
  },
  click: function (p, e) {
    var b = e.target.closest('[data-cat]');
    if (b) { cat = b.getAttribute('data-cat'); return true; }
    b = e.target.closest('[data-pick]');
    if (b) { pick[cat] = +b.getAttribute('data-pick'); return true; }
    b = e.target.closest('[data-area]');
    if (b) { area = +b.getAttribute('data-area'); return true; }
    b = e.target.closest('[data-sector]');
    if (b) { sector = +b.getAttribute('data-sector'); return true; }
    b = e.target.closest('[data-log]');
    if (b) { logTab = b.getAttribute('data-log'); return true; }
    return false;
  }
};
})();

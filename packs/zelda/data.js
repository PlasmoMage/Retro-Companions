// Zelda pack (Retro Companions): what each Game Boy Color Zelda keeps in memory and how to read it. GPL-3.0-or-later.
// Moved from apps/zelda-gbc/assets/games.js with the same addresses and names; only the reader changed (below).
// Addresses come from the community disassemblies, which rebuild these exact ROMs byte for byte:
//   Link's Awakening DX (USA/Europe Rev 2): github.com/zladx/LADX-Disassembly (src/constants/memory/wram.asm)
//   Oracle of Ages / Seasons (USA): github.com/Stewmath/oracles-disasm (include/wram.s)
// and were checked by running each game (tests/probe.c). Nothing from the games is copied here: only addresses, and names
// written by hand. The offsets below are still the Zelda GBC app's own layout (its native/zcore.h): work RAM bank n at
// n * 0x1000 (C000-CFFF = 0000-0FFF, D000-DFFF of bank 1 = 1000-1FFF), high RAM FF80 at 8000, I/O FF00 at 8080. at()
// turns one into the one app's Game Boy offset (the RetroAchievements layout: bank 0 at C000, bank 1 at D000, banks 2-7
// at 10000-15FFF, high RAM at FF80, I/O at FF00), so the addresses stay as they were checked.
var ZG = (function () {
  'use strict';
  function bytes(hex) { var a = []; for (var i = 0; i + 1 < hex.length; i += 2) a.push(parseInt(hex.substr(i, 2), 16)); return a; }
  function hex(v, n) { var s = v.toString(16); while (s.length < n) s = '0' + s; return s.toUpperCase(); }
  function bcd(v) { return (v >> 4) * 10 + (v & 15); }
  function bits(v) { var n = 0; while (v) { n += v & 1; v >>= 1; } return n; }
  function diffBytes(a, b, base) { var d = []; for (var i = 0; i < a.length && i < b.length; i++) if (a[i] !== b[i]) d.push({ addr: base + i, from: a[i], to: b[i] }); return d; }
  // A Zelda GBC app offset (above) as the one app's Game Boy offset.
  function at(o) {
    if (o >= 0x8080) return 0xFF00 + o - 0x8080;                 // I/O
    if (o >= 0x8000) return 0xFF80 + o - 0x8000;                 // high RAM
    if (o < 0x1000) return 0xC000 + o;                           // work RAM bank 0
    if (o < 0x2000) return 0xD000 + o - 0x1000;                  // bank 1
    return 0x10000 + o - 0x2000;                                 // banks 2-7 (Color)
  }
  // Reads several ranges at once (Zelda GBC app offsets): [[off, len], ...] -> a function from such an offset to its byte.
  // A range must not cross from one bank (or area) into another.
  function reader(ranges) {
    var map = [];
    for (var i = 0; i < ranges.length; i++) {
      var r = ranges[i], b = SHELL.mem(at(r[0]), r[1]);
      if (!b || b.length < r[1]) return null;                    // no game running
      map.push([r[0], r[1], b]);
    }
    return function (off) { for (var i = 0; i < map.length; i++) { var m = map[i]; if (off >= m[0] && off < m[0] + m[1]) return m[2][off - m[0]]; } return 0; };
  }

  // ------------------------------------------------------------------ Link's Awakening DX
  var LA_ITEMS = ['', 'Sword', 'Bombs', 'Power Bracelet', 'Shield', 'Bow', 'Hookshot', 'Magic Rod', 'Pegasus Boots', 'Ocarina',
    "Roc's Feather", 'Shovel', 'Magic Powder', 'Boomerang'];
  var LA_PLACES = { 8: "Wind Fish's Egg", 0x0A: 'A cave', 0x0E: 'A shop', 0x0F: 'Trendy Game', 0x10: 'A house', 0x11: 'A cave',
    0x13: 'Dream Shrine', 0x14: 'Kanalet Castle', 0x15: "Bow-Wow's hideout", 0x16: 'Southern Face Shrine', 0x1D: 'Library',
    0x1E: 'A house', 0x1F: 'A cave' };
  var LA_PHOTOS = ['Link at the camera shop', 'Marin on the cliff', 'Marin at the well', 'Mabe Village', 'Grandpa Ulrira', 'Bow-Wow',
    'The thief', 'The fisherman under the bridge', 'Zora', 'Kanalet Castle', 'The ghost', 'The bridge'];
  var LA = {
    title: "Link's Awakening DX", short: 'Awakening', color: '#3fbf7f', prize: 'Instrument', showPrizes: true,
    finalNote: "With all eight instruments, play the Ballad of the Wind Fish at the egg on Mt. Tamaranch.",
    // [name, prize, main item, boss, key that opens it, 1 = not one of the eight, label]
    dungeons: [
      ['Tail Cave', 'Full Moon Cello', "Roc's Feather", 'Moldorm', 'Tail Key'],
      ['Bottle Grotto', 'Conch Horn', 'Power Bracelet', 'Genie', ''],
      ['Key Cavern', "Sea Lily's Bell", 'Pegasus Boots', 'Slime Eye', 'Slime Key'],
      ["Angler's Tunnel", 'Surf Harp', 'Flippers', 'Angler Fish', 'Angler Key'],
      ["Catfish's Maw", 'Wind Marimba', 'Hookshot', 'Slime Eel', ''],
      ['Face Shrine', 'Coral Triangle', 'Power Bracelet L-2', 'Facade', 'Face Key'],
      ["Eagle's Tower", 'Organ of Evening Calm', 'Mirror Shield', 'Evil Eagle', 'Bird Key'],
      ['Turtle Rock', 'Thunder Drum', 'Magic Rod', 'Hot Head', ''],
      ['Color Dungeon', 'Red or Blue Tunic', '', 'Evil Orb', '', 1, 'C']
    ],
    beak: 'Stone Beak', bossKey: 'Nightmare Key',
    trade: ['Yoshi Doll', 'Ribbon', 'Dog Food', 'Bananas', 'Stick', 'Honeycomb', 'Pineapple', 'Hibiscus', 'Letter', 'Broom', 'Fishing Hook',
      'Necklace', 'Scale', 'Magnifying Lens'],
    tips: [
      'Twenty Secret Seashells earn the L-2 Sword at the Seashell Mansion; the count goes back to zero when it is handed over.',
      'Five Golden Leaves from Kanalet Castle get you the Slime Key from Richard.',
      'The Color Dungeon is new in DX. Its reward is a choice of tunic: red doubles your attack, blue halves the damage you take.',
      'Photos are kept in the album at the Camera Shop. Some can only be taken during a particular event, so it is worth checking this list as you go.',
      'Medicine refills your hearts when they run out; Crazy Tracy sells it.'
    ],
    read: function () {
      var m = reader([[0x1B00, 0x110], [0x1DDA, 5], [0x8076, 2]]);
      if (!m) return null;
      var w = function (a) { return m(a - 0xD000 + 0x1000); };          // bank 1 (DB00 .. DDDE)
      var gameplay = w(0xDB95);                                            // 7 and up: a file is being played
      if (gameplay < 7 || !w(0xDB5B)) return { ok: false };
      var L = { ok: true };
      var mapId = m(0x8077), room = m(0x8076), indoor = w(0xDBA5);
      var here = -1;
      if (indoor && mapId < 8) here = mapId; else if (indoor && mapId === 0x0C) here = 6; else if (indoor && mapId === 0xFF) here = 8;
      L.here = here;
      L.place = !indoor ? 'Koholint Island' : here >= 0 ? LA.dungeons[here][0] : LA_PLACES[mapId] || 'Indoors';
      L.life = { q: Math.floor(w(0xDB5A) / 2), max: w(0xDB5B) };                       // health counts eighths of a heart
      L.rupees = bcd(w(0xDB5D)) * 100 + bcd(w(0xDB5E));
      var inv = [], owned = {};
      for (var i = 0; i < 12; i++) { var v = w(0xDB00 + i); inv.push(v); if (v) owned[v] = 1; }
      L.buttons = [LA_ITEMS[inv[0]] || '', LA_ITEMS[inv[1]] || ''];               // B, A
      var sword = w(0xDB4E), shield = w(0xDB44), brace = w(0xDB43);
      var lv = function (n, v, t) { return v > 1 ? t : n; };
      L.items = [
        { n: lv('Sword', sword, 'Sword L-2'), on: sword > 0 },
        { n: lv('Shield', shield, 'Mirror Shield'), on: shield > 0 },
        { n: lv('Power Bracelet', brace, 'Power Bracelet L-2'), on: brace > 0 },
        { n: "Roc's Feather", on: !!owned[10] }, { n: 'Pegasus Boots', on: !!owned[8] }, { n: 'Flippers', on: !!w(0xDB0C) },
        { n: 'Hookshot', on: !!owned[6] }, { n: 'Magic Rod', on: !!owned[7] }, { n: 'Ocarina', on: !!owned[9] },
        { n: 'Shovel', on: !!owned[11] }, { n: 'Boomerang', on: !!owned[13] },
        { n: 'Bow', on: !!owned[5], v: owned[5] ? bcd(w(0xDB45)) + '/' + bcd(w(0xDB78)) : '' },
        { n: 'Bombs', on: !!owned[2], v: owned[2] ? bcd(w(0xDB4D)) + '/' + bcd(w(0xDB77)) : '' },
        { n: 'Magic Powder', on: !!owned[12], v: owned[12] ? bcd(w(0xDB4C)) + '/' + bcd(w(0xDB76)) : '' },
        { n: 'Toadstool', on: !!w(0xDB4B) }, { n: 'Medicine', on: !!w(0xDB0D) }
      ];
      var tunic = w(0xDC0F);
      if (tunic === 1 || tunic === 2) L.items.push({ n: tunic === 1 ? 'Red Tunic' : 'Blue Tunic', on: true });
      L.keys = [['Tail Key', w(0xDB11)], ['Slime Key', w(0xDB15) >= 6], ['Angler Key', w(0xDB12)], ['Face Key', w(0xDB13)], ['Bird Key', w(0xDB14)]]
        .map(function (k) { return { n: k[0], on: !!k[1] }; });
      // dungeons: the five flags of each, kept in wDungeonItemFlags (the one you are in lives in wCurrentDungeonItemFlags)
      L.dungeons = LA.dungeons.map(function (d, k) {
        var base = k < 8 ? 0xDB16 + k * 5 : 0xDDDA, f = [];
        for (var j = 0; j < 5; j++) f.push(w((k === here ? 0xDBCC : base) + j));
        var done = k < 8 ? !!(w(0xDB65 + k) & 2) : tunic === 1 || tunic === 2;
        return { done: done, map: !!f[0], compass: !!f[1], beak: !!f[2], bossKey: !!f[3], keys: f[4], here: k === here };
      });
      var won = L.dungeons.filter(function (d, k) { return k < 8 && d.done; }).length;
      var shells = bcd(w(0xDB0F)), photos = w(0xDC0C) | w(0xDC0D) << 8, leaves = w(0xDB15);
      // Heart pieces: the game keeps only the ones toward the next container (0-3); the rest show as extra hearts beyond
      // the three you start with and the eight from bosses.
      var pieces = Math.max(0, (L.life.max - 3 - won)) * 4 + w(0xDB5C);
      L.counters = [
        { n: 'Pieces of Heart', v: Math.min(12, pieces), max: 12, note: w(0xDB5C) + ' of 4 toward the next heart' },
        { n: 'Secret Seashells', v: sword >= 2 ? shells + 20 : shells, max: 26, note: sword >= 2 ? 'L-2 Sword earned; ' + shells + ' found since' : shells < 20 ? (20 - shells) + ' more for the L-2 Sword' : 'Enough for the L-2 Sword: visit the Seashell Mansion' },
        { n: 'Golden Leaves', v: leaves >= 6 ? 5 : leaves, max: 5, note: leaves >= 6 ? 'Traded for the Slime Key' : '' },
        { n: 'Photographs', v: bits(photos & 0xFFF), max: 12 }
      ];
      L.lists = [{ n: 'Photographs', items: LA_PHOTOS.map(function (p, k) { return { n: p, on: !!(photos >> k & 1) }; }) }];
      var songs = w(0xDB49);
      L.chips = [{ n: 'Ocarina songs', items: [['Ballad of the Wind Fish', 4], ["Manbo's Mambo", 2], ['Frog\'s Song of Soul', 1]].map(function (s) { return { n: s[0], on: !!(songs & s[1]) }; }) }];
      var t = w(0xDB0E);
      L.trade = { at: t, away: !!w(0xDB7F) };
      var bw = w(0xDB56);
      L.notes = [];
      if (bw === 1) L.notes.push('Bow-Wow is with you.');
      if (w(0xDB73)) L.notes.push('Marin is with you.');
      if (w(0xDB79)) L.notes.push('The ghost is with you.');
      if (w(0xDB7B)) L.notes.push('The flying rooster is with you.');
      if (w(0xDB6E)) L.notes.push('You are known as THIEF.');
      return L;
    }
  };


  // Link's Awakening on the original Game Boy keeps the same save block at the same addresses as DX (checked with
  // tests/probe.c on the USA v1.2 ROM: B and A, hearts, rupees, the dungeon flags and instruments read the same). DX
  // added the Color Dungeon, the tunics and the photo album, so those are left out here.
  var LAGB = {
    title: "Link's Awakening", short: 'Awakening', color: LA.color, prize: LA.prize, showPrizes: true, finalNote: LA.finalNote,
    dungeons: LA.dungeons.slice(0, 8), beak: LA.beak, bossKey: LA.bossKey, trade: LA.trade,
    tips: LA.tips.filter(function (t) { return !/Color Dungeon|Photos/.test(t); }),
    read: function () {
      var L = LA.read();
      if (!L || !L.ok) return L;
      if (L.here === 8) { L.here = -1; L.place = 'Indoors'; }
      L.dungeons = L.dungeons.slice(0, 8);
      L.items = L.items.filter(function (i) { return !/Tunic$/.test(i.n); });
      L.counters = L.counters.filter(function (c) { return c.n !== 'Photographs'; });
      L.lists = [];
      return L;
    }
  };

  // ------------------------------------------------------------------ Oracle of Ages / Seasons
  // Both games share one engine; the save block at C600 has the same shape with a few fields moved. Everything below
  // C700 except wActiveGroup etc. (CC00 block). Treasures are a bitset over the ids in constants/common/treasure.s.
  var SWORDS = ['', 'Wooden Sword', 'Noble Sword', 'Master Sword'], SHIELDS = ['', 'Wooden Shield', 'Iron Shield', 'Mirror Shield'];
  var RING_NAMES = ['Friendship', 'Power L-1', 'Power L-2', 'Power L-3', 'Armor L-1', 'Armor L-2', 'Armor L-3', 'Red', 'Blue', 'Green',
    'Cursed', "Expert's", 'Blast', 'Rang L-1', 'GBA Time', "Maple's", 'Steadfast', 'Pegasus', 'Toss', 'Heart L-1', 'Heart L-2',
    "Swimmer's", 'Charge', 'Light L-1', 'Light L-2', "Bomber's", 'Green Luck', 'Blue Luck', 'Gold Luck', 'Red Luck', 'Green Holy',
    'Blue Holy', 'Red Holy', 'Snowshoe', "Roc's", 'Quicksand', 'Red Joy', 'Blue Joy', 'Gold Joy', 'Green Joy', 'Discovery',
    'Rang L-2', 'Octo', 'Moblin', 'Like Like', 'Subrosian', 'First Gen', 'Spin', 'Bombproof', 'Energy', 'Dbl. Edged', 'GBA Nature',
    "Slayer's", 'Rupee', 'Victory', 'Sign', '100th', 'Whisp', 'Gasha', 'Peace', 'Zora', 'Fist', 'Whimsical', 'Protection'];
  var COMPANIONS = { 0x0B: 'Ricky', 0x0C: 'Dimitri', 0x0D: 'Moosh' };
  // treasure ids that can sit on the B and A buttons
  var OR_BUTTON = { 1: 'Shield', 3: 'Bombs', 4: 'Cane of Somaria', 5: 'Sword', 6: 'Boomerang', 7: 'Rod of Seasons', 8: 'Magnetic Gloves',
    0x0A: 'Switch Hook', 0x0C: "Biggoron's Sword", 0x0D: 'Bombchus', 0x0E: 'Flute', 0x0F: 'Seed Shooter', 0x11: 'Harp of Ages',
    0x13: 'Slingshot', 0x15: 'Shovel', 0x16: 'Power Bracelet', 0x17: "Roc's Feather", 0x19: 'Seed Satchel', 0x1E: "Fool's Ore" };

  function oracle(G, A) {
    G.dungeons.forEach(function (d, k) { if (!d[6]) d[6] = String(k); });            // row 0 is the starter cave
    // A: the addresses that differ between the two games (CPU addresses), plus game-specific parts
    G.read = function () {
      var m = reader([[0x0600, 0xF0], [0x0C00, 0x60]]);
      if (!m) return null;
      var w = function (a) { return m(a - 0xC000); };
      var flag = function (base, n) { return !!(w(base + (n >> 3)) >> (n & 7) & 1); };
      var has = function (t) { return flag(A.treasures, t); };
      var maxQ = w(A.maxHealth);
      // A file is being played once the intro has set up Link: max health is a whole number of hearts and the name is set.
      if (!maxQ || maxQ & 3 || maxQ > 80 || !w(0xC602)) return { ok: false };
      var L = { ok: true };
      var dIdx = w(A.dungeonIndex), group = w(A.group);
      var here = dIdx in A.dungeonOf ? A.dungeonOf[dIdx] : -1;
      L.here = here;
      L.place = here >= 0 ? G.dungeons[here][0] : A.places[group] || A.places.other;
      L.life = { q: w(A.maxHealth - 1), max: maxQ >> 2 };
      L.rupees = bcd(w(A.rupees + 1)) * 100 + bcd(w(A.rupees));
      L.buttons = [OR_BUTTON[w(A.invB)] || '', OR_BUTTON[w(A.invA)] || ''];
      var sword = w(A.sword), shield = w(A.shield), sat = w(A.satchel), seedMax = [0, 20, 50, 99][sat] || 0;
      var seeds = [['Ember', 0x20], ['Scent', 0x21], ['Pegasus', 0x22], ['Gale', 0x23], ['Mystery', 0x24]];
      var ctx = { w: w, has: has, flag: flag };
      L.items = [
        { n: has(5) && SWORDS[sword] || 'Sword', on: has(5) },
        { n: has(1) && SHIELDS[shield] || 'Shield', on: has(1) }
      ].concat(A.items(ctx)).concat([
        { n: 'Shovel', on: has(0x15) },
        { n: 'Bombs', on: has(3), v: has(3) ? bcd(w(A.bombs)) + '/' + bcd(w(A.bombs + 1)) : '' },
        { n: 'Bombchus', on: has(0x0D), v: has(0x0D) ? String(bcd(w(A.bombs + 3))) : '' },
        { n: 'Flippers', on: has(0x2E) },
        { n: 'Seed Satchel', on: has(0x19), v: has(0x19) ? 'holds ' + seedMax : '' },
        { n: 'Flute', on: has(0x0E), v: has(0x0E) && COMPANIONS[w(0xC610)] || '' },
        { n: "Biggoron's Sword", on: has(0x0C) }
      ]);
      L.chips = [{ n: 'Seeds', items: seeds.map(function (s, k) { return { n: s[0], on: has(s[1]), v: has(s[1]) ? String(bcd(w(A.seeds + k))) : '' }; }) }]
        .concat(A.chips ? A.chips(ctx) : []);
      L.keys = A.keys.map(function (k) { return { n: k[0], on: has(k[1]) }; }).concat([{ n: 'Maku Seed', on: has(0x36) }]);
      var ess = w(A.essences);
      L.dungeons = G.dungeons.map(function (d, k) {
        var idx = A.indexes[k], map = false, compass = false, boss = false, keys = 0;
        idx.forEach(function (i) {
          map = map || flag(A.maps, i); compass = compass || flag(A.compasses, i); boss = boss || flag(A.bossKeys, i);
          keys += w(A.smallKeys + i);
        });
        return { done: k ? !!(ess >> (k - 1) & 1) : false, map: map, compass: compass, bossKey: boss, keys: keys, here: k === here };
      });
      var won = bits(ess);
      var pieces = Math.max(0, L.life.max - 3 - won) * 4 + w(A.maxHealth + 1);
      var rings = 0, ringList = [];
      for (var r = 0; r < 64; r++) { var got = flag(0xC616, r); if (got) rings++; ringList.push({ n: RING_NAMES[r] + ' Ring', on: got }); }
      var box = w(A.ringBoxLevel), active = w(A.activeRing);
      L.counters = [
        { n: 'Pieces of Heart', v: Math.min(A.heartPieces, pieces), max: A.heartPieces, note: w(A.maxHealth + 1) + ' of 4 toward the next heart' },
        { n: 'Rings', v: rings, max: 64, note: (has(0x2C) ? 'Ring box holds ' + ([0, 1, 3, 5][box] || box) + '. ' : '') +
          (active < 64 && has(0x2C) ? 'Wearing the ' + RING_NAMES[active] + ' Ring. ' : '') +
          (bcd(w(A.ringBoxLevel + 1)) ? bcd(w(A.ringBoxLevel + 1)) + ' still to appraise.' : '') },
        { n: 'Gasha Seeds', v: bcd(w(A.seeds + 5)), max: 99 }
      ].concat(A.counters ? A.counters(ctx) : []);
      L.lists = [{ n: 'Rings', items: ringList }];
      var t = w(A.tradeItem), hold = has(0x41);
      L.trade = { at: hold || t ? Math.min(G.trade.length, t + 1) : 0, away: !hold && t > 0 };
      L.notes = [];
      if (has(0x0E) && COMPANIONS[w(0xC610)]) L.notes.push('Your companion is ' + COMPANIONS[w(0xC610)] + '.');
      if (w(0xC612)) L.notes.push('This is a linked game.');
      var deaths = bcd(w(0xC61F)) * 100 + bcd(w(0xC61E));
      if (deaths) L.notes.push('Deaths so far: ' + deaths + '.');
      if (A.notes) A.notes(ctx, L.notes);
      return L;
    };
    return G;
  }

  var AGES = oracle({
    title: 'Oracle of Ages', short: 'Ages', color: '#4f8fff', prize: 'Essence', showPrizes: true,
    finalNote: 'With all eight Essences of Time, the Maku Tree gives you the Maku Seed, which opens the Black Tower.',
    dungeons: [
      ["Maku Path", '', '', '', '', 1, '0'],
      ["Spirit's Grave", 'Eternal Spirit', 'Power Bracelet', 'Pumpkin Head', 'Graveyard Key'],
      ['Wing Dungeon', 'Ancient Wood', "Roc's Feather", 'Head Thwomp', ''],
      ['Moonlit Grotto', 'Echoing Howl', 'Seed Shooter', 'Shadow Hag', ''],
      ['Skull Dungeon', 'Burning Flame', 'Switch Hook', 'Eyesoar', ''],
      ['Crown Dungeon', 'Sacred Soil', 'Cane of Somaria', 'Smog', 'Crown Key'],
      ["Mermaid's Cave", 'Lonely Peak', 'Mermaid Suit', 'Octogon', 'Mermaid Key and Old Mermaid Key'],
      ["Jabu-Jabu's Belly", 'Rolling Sea', 'Long Hook', 'Plasmarine', ''],
      ['Ancient Tomb', 'Falling Star', 'Power Glove', 'Ramrock', '']
    ],
    beak: '', bossKey: 'Boss Key',
    trade: ['Poe Clock', 'Stationery', 'Stink Bag', 'Tasty Meat', 'Doggie Mask', 'Dumbbell', 'Cheesy Mustache', 'Funny Joke',
      'Touching Book', 'Magic Oar', 'Sea Ukulele', 'Broken Sword'],
    tips: [
      'The Harp of Ages learns three tunes: Echoes (opens Time Portals), Currents (travels from past to present) and Ages (travels anywhere).',
      "Mermaid's Cave spans the present and the past; the page adds both halves' keys together.",
      'Rings are appraised by Vasu in Lynna Village. Unappraised rings do nothing until then.',
      'Plant Gasha Seeds in soft soil and defeat enemies nearby to grow a Gasha Nut.',
      'The trading sequence ends with the Broken Sword, which Patch repairs into the Noble Sword after his minigame.'
    ]
  }, {
    treasures: 0xC69A, maxHealth: 0xC6AB, rupees: 0xC6AD, shield: 0xC6AF, bombs: 0xC6B0, sword: 0xC6B2, satchel: 0xC6B4,
    seeds: 0xC6B9, essences: 0xC6BF, tradeItem: 0xC6C0, activeRing: 0xC6CB, ringBoxLevel: 0xC6CC, invB: 0xC688, invA: 0xC689,
    smallKeys: 0xC672, bossKeys: 0xC682, compasses: 0xC684, maps: 0xC686, group: 0xCC2D, dungeonIndex: 0xCC39, heartPieces: 14,
    // wDungeonIndex -> row; Mermaid's Cave has a present half (6) and a past half (0x0C)
    indexes: [[0], [1], [2], [3], [4], [5], [6, 0x0C], [7], [8]],
    dungeonOf: { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 0x0C: 6, 7: 7, 8: 8 },
    places: { 0: 'Labrynna, present', 1: 'Labrynna, past', 2: 'Indoors, present', 3: 'Indoors, past', other: 'Underground' },
    items: function (c) {
      var w = c.w, has = c.has, hook = w(0xC6B6), brace = w(0xC6B8);
      return [
        { n: brace > 1 ? 'Power Glove' : 'Power Bracelet', on: has(0x16) },
        { n: "Roc's Feather", on: has(0x17) },
        { n: 'Seed Shooter', on: has(0x0F) },
        { n: hook > 1 ? 'Long Hook' : 'Switch Hook', on: has(0x0A) },
        { n: 'Cane of Somaria', on: has(4) },
        { n: 'Harp of Ages', on: has(0x11) },
        { n: 'Mermaid Suit', on: has(0x4A) }
      ];
    },
    chips: function (c) {
      return [{ n: 'Harp tunes', items: [['Tune of Echoes', 0x25], ['Tune of Currents', 0x26], ['Tune of Ages', 0x27]]
        .map(function (s) { return { n: s[0], on: c.has(s[1]) }; }) }];
    },
    keys: [['Graveyard Key', 0x42], ['Crown Key', 0x43], ['Mermaid Key', 0x44], ['Old Mermaid Key', 0x45], ['Library Key', 0x46],
      ['Book of Seals', 0x55], ['Island Chart', 0x54], ['Zora Scale', 0x4E], ['Tokay Eyeball', 0x4F], ['Ricky\'s Gloves', 0x48],
      ['Cheval Rope', 0x52], ['Tuni Nut', 0x4C], ['Scent Seedling', 0x4D], ['Bomb Flower', 0x49], ['Fairy Powder', 0x51],
      ['Goron Letter', 0x59], ['Lava Juice', 0x5A], ['Brother Emblem', 0x5B], ['Goron Vase', 0x5C], ['Goronade', 0x5D],
      ['Rock Brisket', 0x5E], ['Slate', 0x4B]],
    counters: function (c) { var n = c.w(0xC6C3); return n || c.has(0x4B) ? [{ n: 'Slates (Ancient Tomb)', v: n, max: 4 }] : []; }
  });

  var SEASON_NAMES = ['Spring', 'Summer', 'Autumn', 'Winter'];
  var SEASONS = oracle({
    title: 'Oracle of Seasons', short: 'Seasons', color: '#ff8a3d', prize: 'Essence', showPrizes: true,
    finalNote: "With all eight Essences of Nature, the Maku Tree gives you the Maku Seed, which opens the way to Onox's Castle.",
    dungeons: [
      ["Hero's Cave", '', 'Wooden Sword', '', '', 1, '0'],
      ['Gnarled Root Dungeon', 'Fertile Soil', 'Seed Satchel', 'Aquamentus', 'Gnarled Key'],
      ["Snake's Remains", 'Gift of Time', 'Power Bracelet', 'Dodongo', ''],
      ["Poison Moth's Lair", 'Bright Sun', "Roc's Feather", 'Mothula', ''],
      ['Dancing Dragon Dungeon', 'Soothing Rain', 'Slingshot', 'Gohma', 'Floodgate Key'],
      ["Unicorn's Cave", 'Nurturing Warmth', 'Magnetic Gloves', 'Digdogger', ''],
      ['Ancient Ruins', 'Blowing Wind', 'Magic Boomerang', 'Manhandla', ''],
      ["Explorer's Crypt", 'Seed of Life', "Roc's Cape", 'Gleeok', ''],
      ['Sword & Shield Maze', 'Changing Seasons', 'Hyper Slingshot', 'Medusa Head', '']
    ],
    beak: '', bossKey: 'Boss Key',
    trade: ['Cuccodex', 'Lon Lon Egg', 'Ghastly Doll', 'Iron Pot', 'Lava Soup', 'Goron Vase', 'Fish', 'Megaphone', 'Mushroom',
      'Wooden Bird', 'Engine Grease', 'Phonograph'],
    tips: [
      'The Rod of Seasons learns a season at each of the four towers in the Temple of Seasons area; stand on a tree stump to change it.',
      'Ore Chunks are the money of Subrosia. Dig and smash rocks there to collect them.',
      'Four golden beasts each appear in one season. Defeat all four and an old man near the Lost Woods gives you a ring.',
      'Rings are appraised by Vasu in Horon Village. Unappraised rings do nothing until then.',
      'Plant Gasha Seeds in soft soil and defeat enemies nearby to grow a Gasha Nut.'
    ]
  }, {
    treasures: 0xC692, maxHealth: 0xC6A3, rupees: 0xC6A5, shield: 0xC6A9, bombs: 0xC6AA, sword: 0xC6AC, satchel: 0xC6AE,
    seeds: 0xC6B5, essences: 0xC6BB, tradeItem: 0xC6BC, activeRing: 0xC6C5, ringBoxLevel: 0xC6C6, invB: 0xC680, invA: 0xC681,
    smallKeys: 0xC66E, bossKeys: 0xC67A, compasses: 0xC67C, maps: 0xC67E, group: 0xCC49, dungeonIndex: 0xCC55, heartPieces: 12,
    indexes: [[0], [1], [2], [3], [4], [5], [6], [7], [8]],
    dungeonOf: { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8 },
    places: { 0: 'Holodrum', 1: 'Subrosia', 2: 'Maku Tree', 3: 'Indoors', other: 'Underground' },
    items: function (c) {
      var w = c.w, has = c.has;
      return [
        { n: 'Power Bracelet', on: has(0x16) },
        { n: w(0xC6B4) > 1 ? "Roc's Cape" : "Roc's Feather", on: has(0x17) },
        { n: w(0xC6B3) > 1 ? 'Hyper Slingshot' : 'Slingshot', on: has(0x13) },
        { n: w(0xC6B1) > 1 ? 'Magic Boomerang' : 'Boomerang', on: has(6) },
        { n: 'Rod of Seasons', on: has(7) },
        { n: 'Magnetic Gloves', on: has(8) },
        { n: "Fool's Ore", on: has(0x1E) }
      ];
    },
    chips: function (c) {
      var got = c.w(0xC6B0), now = c.w(0xCC4E);
      return [{ n: 'Seasons for the rod', items: SEASON_NAMES.map(function (n, k) { return { n: n, on: !!(got >> k & 1), v: k === now ? 'now' : '' }; }) }];
    },
    keys: [['Gnarled Key', 0x42], ['Floodgate Key', 0x43], ['Dragon Key', 0x44], ['Star-Shaped Ore', 0x45], ['Ribbon', 0x46],
      ['Spring Banana', 0x47], ["Ricky's Gloves", 0x48], ['Bomb Flower', 0x49], ["Pirate's Bell", 0x4A], ['Treasure Map', 0x4B],
      ['Round Jewel', 0x4C], ['Pyramid Jewel', 0x4D], ['Square Jewel', 0x4E], ['X-Shaped Jewel', 0x4F], ['Red Ore', 0x50],
      ['Blue Ore', 0x51], ['Hard Ore', 0x52], ["Member's Card", 0x53], ["Master's Plaque", 0x54]],
    counters: function (c) {
      var golden = c.w(0xC6C9) & 15;
      return [
        { n: 'Ore Chunks', v: bcd(c.w(0xC6A8)) * 100 + bcd(c.w(0xC6A7)), max: 999 },
        { n: 'Golden beasts', v: bits(golden), max: 4, note: ['Octorok', 'Moblin', 'Darknut', 'Lynel'].filter(function (n, k) { return !(golden >> k & 1); }).join(', ').replace(/^(.+)$/, 'Still to find: $1') }
      ];
    }
  });

  return { GAMES: { 1: LA, 2: AGES, 3: SEASONS, 7: LAGB }, NAMES: ['', "Link's Awakening DX", 'Oracle of Ages', 'Oracle of Seasons'], bytes: bytes, hex: hex, bcd: bcd, bits: bits, diffBytes: diffBytes, reader: reader, at: at };
})();

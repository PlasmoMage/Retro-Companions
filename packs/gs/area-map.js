// Original simplified cartography from the player's live tile tables. GPL-3.0-or-later.
// Cartridge table offsets and camera research documented by GoldenSun3DS contributors (MIT, licenses/GoldenSun3DS-MIT.txt):
// https://github.com/Exhilo62/GoldenSun-DualScreenCompanion/blob/main/docs/MAP_DATA.md
var GSAreaMap = (function () {
  'use strict';
  var S = window.SHELL, cached, calibration;
  var format = {
    1: { fileTable: 0x320000, mapTable: 0x9F1AC, setTable: 0x13784, fileBase: 296, count: 205, camera: 0x1AD4 },
    2: { fileTable: 0x680000, mapTable: 0xF17AC, setTable: 0x2F380, fileBase: 620, count: 325, camera: 0x112C }
  };

  function u16(b, o) { return b[o] | b[o + 1] << 8; }
  function u32(b, o) { return (u16(b, o) | u16(b, o + 2) << 16) >>> 0; }
  function wrap(n, size) { return ((n % size) + size) % size; }

  function header(config, area) {
    if (area < 3 || area >= config.count || !S.rom) return null;
    var fileRoot = S.rom(config.fileTable, 8);
    if (u32(fileRoot, 0) !== 0x08000000 || u32(fileRoot, 4) !== 0x08000000 + config.fileTable) return null;
    var setRow = S.rom(config.mapTable + area * 8, 8);
    var set = u16(setRow, 0);
    if (setRow.length !== 8 || set > 400) return null;
    var entry = S.rom(config.setTable + set * 12, 2);
    if (entry.length !== 2) return null;
    var pointer = u32(S.rom(config.fileTable + (config.fileBase + u16(entry, 0)) * 4, 4), 0);
    if (pointer < 0x08000000 || pointer >= 0x09000000) return null;
    var h = S.rom(pointer - 0x08000000, 36);
    var width = h[2] >> 1, height = h[3] >> 1;
    return h.length === 36 && width && height ? { width: width, height: height, layers: [0, 1, 2].map(function (k) {
      return [h[12 + 8 * k] >> 1, h[13 + 8 * k] >> 1];
    }), x: h[28] * 8, y: h[29] * 8 } : null;
  }

  // Each map block becomes one paper/ink color index. Pixel art and palettes aren't copied into the atlas.
  function footprint(h, read) {
    var cells = read(0x18000, 0x10000), dict = read(0x28000, 0x8000), vram = read(0x48000, 0x10000);
    if (!cells || !dict || !vram || !vram.some(function (n) { return n !== 0; })) return null;
    var occupancy = new Uint8Array(0x10000 / 32);
    for (var tile = 0; tile < occupancy.length; tile++) {
      var n = 0, start = tile * 32;
      for (var t = start; t < start + 32; t++) {
        if (vram[t] & 15) n++;
        if (vram[t] >> 4) n++;
      }
      occupancy[tile] = n;
    }
    function cellId(k, x, y) {
      var layer = h.layers[k];
      return u16(cells, (((y + layer[1]) & 127) * 128 + ((x + layer[0]) & 127)) * 4) & 4095;
    }
    // One map file often holds several rooms (a lighthouse floor, a town and its houses) with a plain filler block
    // between them, drawn with solid tiles. Per layer, the block that fills most of the map's edge is that filler:
    // it counts as empty, so the rooms keep their shapes instead of merging into one rectangle.
    var filler = h.layers.map(function (layer, k) {
      var count = {}, edge = 0, best = -1;
      for (var x = 0; x < h.width; x++) [0, h.height - 1].forEach(function (y) { var id = cellId(k, x, y); count[id] = (count[id] || 0) + 1; edge++; });
      for (var y = 1; y < h.height - 1; y++) [0, h.width - 1].forEach(function (x) { var id = cellId(k, x, y); count[id] = (count[id] || 0) + 1; edge++; });
      Object.keys(count).forEach(function (id) { if (best < 0 || count[id] > count[best]) best = +id; });
      return count[best] * 2 > edge ? best : -1;
    });
    var pixels = new Uint8Array(h.width * h.height), filled = 0;
    for (var y = 0; y < h.height; y++) for (var x = 0; x < h.width; x++) {
      var coverage = 0;
      for (var k = 0; k < h.layers.length; k++) {
        var id = cellId(k, x, y), n = 0;
        if (id === filler[k]) continue;
        for (var q = 0; q < 4; q++) {
          var tile = (u16(dict, id * 8 + q * 2) & 1023) + (k === 0 ? 0 : 1024);
          n += occupancy[tile];
        }
        coverage = Math.max(coverage, n);
      }
      pixels[y * h.width + x] = coverage === 0 ? 0 : coverage < 128 ? 1 : 2;
      if (coverage) filled++;
    }
    if (!filled) return null;
    var outlined = pixels.slice();
    for (var y = 0; y < h.height; y++) for (var x = 0; x < h.width; x++) {
      var i = y * h.width + x;
      if (pixels[i] && (x === 0 || y === 0 || x === h.width - 1 || y === h.height - 1 ||
          !pixels[i - 1] || !pixels[i + 1] || !pixels[i - h.width] || !pixels[i + h.width])) outlined[i] = 3;
    }
    return png(h.width, h.height, outlined);
  }

  // Small indexed PNG with one uncompressed DEFLATE block. Image data stays inside the pack WebView.
  function png(width, height, pixels) {
    function word(n) { return [n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255]; }
    function chunk(name, data) {
      var payload = name.split('').map(function (ch) { return ch.charCodeAt(0); }).concat(data), crc = -1;
      payload.forEach(function (b) {
        crc ^= b;
        for (var bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xEDB88320 : 0);
      });
      return word(data.length).concat(payload, word(~crc));
    }
    var raw = [], a = 1, b = 0;
    for (var y = 0; y < height; y++) {
      raw.push(0);
      for (var x = 0; x < width; x++) raw.push(pixels[y * width + x]);
    }
    raw.forEach(function (v) { a = (a + v) % 65521; b = (b + a) % 65521; });
    var n = raw.length, inv = ~n;
    var z = [0x78, 1, 1, n & 255, n >> 8, inv & 255, inv >> 8 & 255].concat(raw, word((b << 16) | a));
    var data = [137, 80, 78, 71, 13, 10, 26, 10].concat(
      chunk('IHDR', word(width).concat(word(height), [8, 3, 0, 0, 0])),
      chunk('PLTE', [239, 219, 175, 157, 179, 159, 195, 202, 160, 84, 108, 92]),
      chunk('IDAT', z), chunk('IEND', []));
    return 'data:image/png;base64,' + btoa(data.map(function (v) { return String.fromCharCode(v); }).join(''));
  }

  // GS1 can calibrate camera-local coordinates from the player's RAM coordinates and moving OAM objects.
  // TLA uses the nearest plausible party-sized object to the camera center. The UI labels the marker approximate.
  function position(game, area, config, h, read) {
    var cam = read(config.camera, 4), oam = read(0x60000, 0x400);
    if (!cam || !oam) return null;
    var cx = u16(cam, 0), cy = u16(cam, 2), candidates = [];
    for (var i = 0; i < 0x400; i += 8) {
      var a0 = u16(oam, i), a1 = u16(oam, i + 2);
      if ((a0 & 0xC000) || (a0 & 0x0300) === 0x0200 || (a1 >> 14) !== 2) continue;
      var x = a1 & 511, y = a0 & 255;
      if (x > 255) x -= 512;
      if (y > 239) y -= 256;
      if (x >= -16 && x < 240 && y >= -24 && y < 160) candidates.push([x + 16, y + 26]);
    }
    var ex = 120, ey = 84;
    if (game === 1) {
      var player = read(0x38EC6, 10);
      if (player) {
        var px = u16(player, 0), py = u16(player, 8);
        if (!px && !py) return null;
        if (!calibration || calibration.area !== area || Math.abs(px - calibration.x) > 128 ||
            Math.abs(py - calibration.y) > 128) calibration = { area: area, x: px, y: py, votes: {} };
        var c = calibration, best = null;
        if (c.x !== px || c.y !== py) candidates.forEach(function (p) {
          var ox = p[0] - px + cx, oy = p[1] - py + cy, key = ox + ':' + oy;
          if (!c.votes[key] && Object.keys(c.votes).length < 128) c.votes[key] = [ox, oy, 0];
          if (c.votes[key]) c.votes[key][2]++;
        });
        Object.keys(c.votes).forEach(function (key) {
          var v = c.votes[key];
          if (v[2] >= 3 && (!best || v[2] > best[2])) best = v;
        });
        if (best) { ex = px + best[0] - cx; ey = py + best[1] - cy; }
        c.x = px; c.y = py;
      }
    }
    var point = null, distance = 40 * 40;
    candidates.forEach(function (p) {
      var d = (p[0] - ex) * (p[0] - ex) + (p[1] - ey) * (p[1] - ey);
      if (d < distance) { distance = d; point = p; }
    });
    if (!point) return null;
    return [wrap(cx - h.x + point[0], h.width * 16) / (h.width * 16),
      wrap(cy - h.y + point[1], h.height * 16) / (h.height * 16)];
  }

  function html(game, area, read, name) {
    var config = format[game];
    if (!config) return '';
    if (!cached || cached.area !== area || cached.game !== game) {
      var h = header(config, area);
      cached = { area: area, game: game, header: h, image: null };
    }
    var h = cached.header;
    if (!h) return '';
    if (!cached.image) cached.image = footprint(h, read);
    if (!cached.image) return '';
    var point = position(game, area, config, h, read);
    var marker = point ? '<i class="gs-player-marker" style="left:' + (100 * point[0]).toFixed(1) +
      '%;top:' + (100 * point[1]).toFixed(1) + '%" aria-label="Approximate player position"></i>' : '';
    return '<section class="gs-panel gs-live-map"><h3>' + (name ? String(name).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }) : 'Area map') + ' <small>Area ' + area + '</small></h3>' +
      '<div class="gs-map-sheet" style="width:min(100%,' + Math.round(300 * h.width / h.height) + 'px)"><img src="' + cached.image +
      '" width="' + h.width + '" height="' + h.height + '" alt="Schematic layout of the current area">' + marker +
      '</div><p class="dim">' + (point ? 'Blinking dot · Approximate player position' : 'Player marker unavailable here') + '</p></section>';
  }

  return { html: html, reset: function () { cached = calibration = null; } };
})();

#!/usr/bin/env python3
"""Test memory for the Zelda pack (packs/zelda): one dump per game of the one app's Game Boy address space (0x16000 bytes,
the RetroAchievements layout: work RAM bank 0 at C000, bank 1 at D000, high RAM at FF80), with a made-up save in progress
written at the addresses packs/zelda/data.js reads. The values are set by hand to the moment the game frames in
packs/zelda/docs/screenshots show (hearts, rupees, buttons, place); nothing comes from a ROM.
usage: python3 packs/zelda/tests/fixture.py OUTDIR   -> OUTDIR/la.ram, ages.ram, seasons.ram
then:  node tests/pack_preview.js packs/zelda 1 OUTDIR/la.ram OUT 620 540"""
import os, sys

SPACE = 0x16000


def dump(sets):
    m = bytearray(SPACE)
    for a, v in sets.items():
        vals = v if isinstance(v, (list, bytes)) else [v]
        for i, x in enumerate(vals): m[a + i] = x
    return m


def bitset(base, ids):
    out = {}
    for t in ids: out[base + (t >> 3)] = out.get(base + (t >> 3), 0) | 1 << (t & 7)
    return out


def la():
    s = {
        0xDB95: 0x0B,                       # a file is being played
        0xDB5B: 6, 0xDB5A: 44,              # 6 heart containers, 5.5 hearts
        0xDB5D: 0x01, 0xDB5E: 0x53,         # 153 rupees (BCD)
        0xDB00: [1, 4, 3, 0x0A, 8, 0x0B, 2, 0x0C, 0, 0, 0, 0],   # B: sword, A: shield, then the bag
        0xDB4E: 1, 0xDB44: 1, 0xDB43: 1,
        0xDB4D: 0x12, 0xDB77: 0x30, 0xDB4C: 0x10, 0xDB76: 0x20,
        0xDB11: 1,                          # Tail Key
        0xDB65: [2, 2],                     # two instruments
        0xDB16: [1, 1, 1, 1, 0], 0xDB1B: [1, 1, 0, 1, 0],
        0xDBA5: 0, 0xFFF7: 0, 0xFFF6: 0x92, # outdoors on Koholint Island
        0xDB5C: 1, 0xDB0F: 0x05, 0xDC0C: 0x03, 0xDB15: 1, 0xDB49: 0, 0xDB0E: 2,
    }
    return dump(s)


def ages():
    s = bitset(0xC69A, [1, 3, 5, 0x0F, 0x16, 0x19, 0x20, 0x42])
    s.update({
        0xC602: 0x4C,                       # the player's name is set
        0xC6AB: 20, 0xC6AA: 19, 0xC6AC: 2,  # 5 hearts, 4.75 filled
        0xC6AD: 0x45, 0xC6AE: 0x01,         # 145 rupees
        0xC6AF: 1, 0xC6B0: [0x08, 0x10], 0xC6B2: 1, 0xC6B4: 1, 0xC6B8: 1,
        0xC6B9: [0x14, 0, 0, 0, 0, 0x01],
        0xC6BF: 0x03, 0xC6C0: 0,            # Eternal Spirit and Ancient Wood
        0xC688: 5, 0xC689: 0x0F,
        0xC673: 1, 0xC684: 0x02, 0xC686: 0x02,   # Spirit's Grave: map, compass, one small key
        0xCC2D: 0, 0xCC39: 0xFF,            # Labrynna, present
    })
    return dump(s)


def seasons():
    s = bitset(0xC692, [1, 5, 7, 0x13, 0x16, 0x19, 0x20, 0x42])
    s.update({
        0xC602: 0x4C,
        0xC6A3: 16, 0xC6A2: 14, 0xC6A4: 0,  # 4 hearts, 3.5 filled
        0xC6A5: 0x20, 0xC6A6: 0x01,         # 120 rupees
        0xC6A9: 1, 0xC6AC: 1, 0xC6AE: 1, 0xC6B3: 1, 0xC6B0: 0x08, 0xCC4E: 3,   # the rod knows Winter, as at the start
        0xC6B5: [0x12, 0, 0, 0, 0, 0],
        0xC6BB: 0x01, 0xC6BC: 0,
        0xC680: 5, 0xC681: 7,               # B: sword, A: Rod of Seasons
        0xC67C: 0x02, 0xC67E: 0x02,
        0xCC49: 0, 0xCC55: 0xFF,            # out in Holodrum
    })
    return dump(s)


out = sys.argv[1]
os.makedirs(out, exist_ok=True)
for name, f in (('la', la), ('ages', ages), ('seasons', seasons)):
    open(os.path.join(out, name + '.ram'), 'wb').write(f())
print('wrote la.ram, ages.ram, seasons.ram in', out)

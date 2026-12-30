#!/usr/bin/env python3
"""Test memory for the Castlevania pack's pages: the one app's address space for each game (GBA 0x48000 bytes with
IWRAM at 0 and EWRAM at 0x8000; DS 4 MB from 02000000; NES 64 KB), with a made-up save part way through the game,
written at the addresses packs/castlevania/data.js and classic.js read. Values are set by hand; nothing comes from a ROM
or a real save. Used for the layout pictures and checks.
usage: python3 packs/castlevania/tests/fixture.py OUTDIR
  -> OUTDIR/aos.ram (game 3), hod.ram (1), cotm.ram (2), dos.ram (4), por.ram (5), ooe.ram (6), sq.ram (8)
then:  node tests/pack_preview.js packs/castlevania 3 OUTDIR/aos.ram OUT 620 540"""
import os, struct, sys

m = bytearray(0x48000)
m[0x8010] = 4                                            # in the game
m[0x1B279] = 27                                          # level
struct.pack_into('<HHHH', m, 0x1B27A, 320, 140, 402, 180)  # HP, MP, max HP, max MP (HP as in the docs picture's frame)
struct.pack_into('<II', m, 0x1B28C, 48210, 18420)       # experience, gold
for b in (12, 11, 15, 10, 4, 1): m[0x837E + (b >> 3)] |= 1 << (b & 7)   # Big Golem ... Death beaten
for at, n, every in ((0x1B31C, 55, 2), (0x1B354, 24, 3), (0x1B36E, 35, 2), (0x1B392, 6, 2)):   # souls held, one in every few
    for i in range(0, n, every): m[at + (i >> 1)] |= 1 << ((i & 1) * 4)
for q in range(2, 31, 2): m[0x80C0 + 4 * q:0x80C4 + 4 * q] = b'\xff' * 4   # explored map: even words, rows 1-15 of the left half
os.makedirs(sys.argv[1], exist_ok=True)
open(os.path.join(sys.argv[1], 'aos.ram'), 'wb').write(m)

def bits(m, at, nums):
    for b in nums: m[at + (b >> 3)] |= 1 << (b & 7)
def save(name, m): open(os.path.join(sys.argv[1], name), 'wb').write(m)

# Harmony of Dissonance (GBA)
m = bytearray(0x48000); m[0x800C] = 3; m[0x2077C] = 18
struct.pack_into('<HH', m, 0x2054E, 214, 88); struct.pack_into('<HHH', m, 0x20786, 260, 130, 80); struct.pack_into('<H', m, 0x20794, 46)
struct.pack_into('<II', m, 0x20798, 15230, 4120)
bits(m, 0x8358, (1, 2, 3, 4, 5, 7)); bits(m, 0x2083F, (0, 1, 2, 4, 6, 7)); bits(m, 0x2083E, (0, 1, 3)); bits(m, 0x207BC, (0, 1, 5))
bits(m, 0x20843, (0, 1, 2, 5, 9, 13, 16, 20))
for q in range(1, 40, 2): m[0x80C0 + 4 * q:0x80C4 + 4 * q] = b'\xff' * 4   # explored map: Castle A (odd words), left half
for q in range(2, 21, 2): m[0x8200 + 4 * q:0x8204 + 4 * q] = b'\xff' * 4   # Castle B (even words), rows 1-10 of the right half
save('hod.ram', m)

# Circle of the Moon (GBA)
m = bytearray(0x48000); m[0xC5D8] = 6
struct.pack_into('<HHHH', m, 0x2D62E, 380, 0, 520, 0); struct.pack_into('<HH', m, 0x2D636, 140, 0); struct.pack_into('<HHHH', m, 0x2D63A, 190, 72, 90, 0)
struct.pack_into('<II', m, 0x2D664, 24, 41200)
bits(m, 0x2D374, (0xB3, 0xB4, 0xB5, 0xB6))
for i in (0, 2, 3, 6): m[0x2D674 + i] = 1          # attribute cards
for i in (0, 1, 4): m[0x2D674 + 10 + i] = 1        # action cards
for i in (0, 1, 2, 3, 6): m[0x2D72F + i] = 1       # magic items
m[0x2D72C:0x2D72F] = bytes((4, 3, 5))
m[0x2D440 + 8 * 8:0x2D440 + 8 * 21] = b'\xff' * (8 * 13)   # explored map: rows 8-20 (64 cells a row)
save('cotm.ram', m)

# Dawn of Sorrow (DS)
m = bytearray(0x400000); m[0xC07E8] = 2
struct.pack_into('<H', m, 0xF740C, 31); struct.pack_into('<HHHHHHH', m, 0xF7410, 402, 470, 160, 210, 3, 1, 2)
struct.pack_into('<II', m, 0xF7448, 88120, 30210); struct.pack_into('<I', m, 0xF703C, 60 * 60 * 60 * 6 + 60 * 60 * 21)
bits(m, 0xF7038, (1, 2, 3, 4, 5, 6, 7))
for i in range(0, 120, 2): m[0xF70D0 + (i >> 1)] |= 1 << ((i & 1) * 4)
save('dos.ram', m)

# Portrait of Ruin (DS)
m = bytearray(0x400000); m[0xF6284] = 2; m[0x111785] = 4
struct.pack_into('<H', m, 0x112168, 29); struct.pack_into('<HHHH', m, 0x11216C, 380, 455, 120, 160)
struct.pack_into('<II', m, 0x1121C0, 70500, 22800); struct.pack_into('<I', m, 0x1119E0, 60 * 60 * 60 * 5 + 60 * 60 * 9)
bits(m, 0x1119DC, (1, 2, 3, 4, 5, 6, 7, 8))
for i in range(0, 90, 3): m[0x111A6C + (i >> 1)] |= 1 << ((i & 1) * 4)
for i, v in enumerate((8, 8, 8, 4, 2, 2, 1, 8, 0, 8, 2)): m[0x111EAC + i] = v
# the explored map (2 bits a cell from 02111794; pormap.js numbers the cells): Dracula's Castle's first 200 cells explored,
# the next 40 only on the map (low bit), and City of Haze (from cell 1120) half explored
for n in list(range(4, 204)) + list(range(1120, 1200)): m[0x111794 + (n >> 2)] |= 3 << ((n & 3) * 2)
for n in range(204, 244): m[0x111794 + (n >> 2)] |= 1 << ((n & 3) * 2)
save('por.ram', m)

# Order of Ecclesia (DS)
m = bytearray(0x400000); m[0x1516D0] = 1; m[0xFFCB9] = 5
struct.pack_into('<HHHHHHHH', m, 0x1002B0, 33, 0, 612, 700, 190, 240, 74, 99)
struct.pack_into('<II', m, 0x10030C, 120400, 48650); struct.pack_into('<I', m, 0x100374, 60 * 60 * 60 * 7 + 60 * 60 * 14)
bits(m, 0x1003E4, (1, 2, 3, 4, 5, 6, 7, 8))
for i in range(0, 60, 2): m[0x1003E9 + i] = 0x11
bits(m, 0x100388, (0x07, 0x2A, 0x2D, 0x32, 0x38, 0x3C, 0x40, 0x0D))
# quests: 1 done, 4 ready to hand in, 2 taken (the villager page's blue, green and yellow marks)
for i, v in enumerate((7, 7, 7, 6, 2, 7, 0, 2, 7, 5, 6, 0, 7)): m[0x1005F0 + (i >> 1)] |= v << ((i & 1) * 4)
bits(m, 0x100344, tuple(range(0, 52)) + (55, 56, 60, 107, 108, 109, 110, 111, 112, 113, 114))  # Enemies guide
# the explored map (2 bits a cell from 02100144; ooemap.js numbers the cells): Dracula's Castle's first 160 cells
# visited and the next 20 on the map only, all of Ecclesia (520-532), half of Training Hall (536-563)
def cell(n, v): m[0x100144 + (n >> 2)] |= v << ((n & 3) * 2)
for n in list(range(0, 160)) + list(range(520, 533)) + list(range(536, 564)): cell(n, 3)
for n in range(160, 180): cell(n, 1)
save('ooe.ram', m)

# Simon's Quest (NES)
m = bytearray(0x10000)
m[0x48:0x4A] = bytes((0x35, 0x01)); m[0x46:0x48] = bytes((0x40, 0x02)); m[0x8B] = 3
m[0x83] = 0x02; m[0x86] = 0x19; m[0x85] = 0x30; m[0x82] = 1
m[0x434] = 2; m[0x91] = 0b0100111; m[0x4A] = 0b1011001; m[0x92] = 0b1101; m[0x4C] = 0x00; m[0x4D] = 0x03
save('sq.ram', m)

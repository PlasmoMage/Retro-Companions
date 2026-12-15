#!/usr/bin/env python3
"""Test memory for the Castlevania pack's Aria of Sorrow page (game 3): the one app's GBA address space (0x48000 bytes:
IWRAM at 0, EWRAM at 0x8000), with a made-up save part way through the game, written at the addresses packs/castlevania/
data.js reads. Values are set by hand; nothing comes from a ROM or a real save. Used for the theme pictures.
usage: python3 packs/castlevania/tests/fixture.py OUTDIR   -> OUTDIR/aos.ram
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
os.makedirs(sys.argv[1], exist_ok=True)
open(os.path.join(sys.argv[1], 'aos.ram'), 'wb').write(m)

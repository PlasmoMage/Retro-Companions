# Makes test data for the Spyro pack (packs/spyro): for each game, a 2 MB main-RAM dump laid out as packs/spyro/data.js
# says, part way through the game. Nothing here comes from a real disc.
# usage: python3 tests/spyro_fixture.py OUTDIR   -> OUTDIR/spyro1.ram, spyro2.ram, spyro3.ram
# then:  node tests/pack_preview.js packs/spyro 3 OUTDIR/spyro3.ram OUT 540 960 --tap='pk-levels:[data-l="1"]'
import os, struct, sys

def w32(r, at, v): r[at:at + 4] = struct.pack('<I', v)

def spyro1():
    r = bytearray(2 << 20)
    w32(r, 0x7581c, 0x801bfbb0)                       # the game is running
    gems = {0: 100, 1: 180, 2: 100, 3: 200, 4: 37, 5: 300, 6: 120, 7: 400}
    dragons = {0: 4, 1: 3, 2: 3, 3: 4, 4: 1, 6: 2, 7: 1}
    eggs = {1: 1, 3: 0, 7: 1}
    for i, v in gems.items(): w32(r, 0x77420 + 4 * i, v)
    for i, v in dragons.items(): w32(r, 0x772d8 + 4 * i, v)
    for i, v in eggs.items(): w32(r, 0x76fe8 + 4 * i, v)
    w32(r, 0x75860, sum(gems.values())); w32(r, 0x75750, sum(dragons.values())); w32(r, 0x75810, sum(eggs.values()))
    w32(r, 0x7582c, 5); w32(r, 0x78bbc, 2); r[0x7596c] = 21   # Dry Canyon
    return r

def spyro2():
    r = bytearray(2 << 20)
    r[0x681c8] = 0; r[0x67024] = 0
    gems = {0: 400, 1: 400, 2: 312, 3: 400, 9: 120}
    for i, v in gems.items(): w32(r, 0x6ac04 + 4 * i, v)
    for i in (1, 3): r[0x6b264 + i] = 1               # talismans: Glimmer, Colossus
    orbs = {0: 0b1011, 1: 0b111, 2: 0b01, 3: 0b100}
    for i, v in orbs.items(): r[0x69fd0 + i] = v
    for k in (2, 13): r[0x6470c + k] = 1              # skill points: Colossus hockey, Idol Springs
    r[0x646be] = 1; r[0x646be + 8] = 1                # two Dragon Shores tokens
    w32(r, 0x670cc, sum(gems.values())); r[0x6702c] = sum(bin(v).count('1') for v in orbs.values()); r[0x67108] = 2
    w32(r, 0x6712c, 4); w32(r, 0x6a248, 3); r[0x66f54] = 2   # Idol Springs
    return r

def spyro3():
    r = bytearray(2 << 20)
    r[0x6e424] = 0; r[0x6c758] = 0; w32(r, 0x6e434, 0x01010101)
    gems = {0: 400, 1: 350, 2: 400, 5: 120, 9: 210}
    for i, v in gems.items(): w32(r, 0x71af0 + 4 * i, v)
    eggs = {0: 0b11111, 1: 0b101011, 2: 0b111111, 5: 0b001, 7: 0b1}
    for i, v in eggs.items(): r[0x703e0 + i] = v
    r[0x66ca0] = 3; r[0x66ca2] = 3                     # skill points: Sunny Villa trees, Molten Crater tiki heads
    w32(r, 0x6c7fc, sum(gems.values())); w32(r, 0x6c740, sum(bin(v).count('1') for v in eggs.values()))
    w32(r, 0x6c864, 6); w32(r, 0x70688, 1); r[0x6c69c] = 11   # Sunny Villa
    return r

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
for n, f in (('spyro1', spyro1), ('spyro2', spyro2), ('spyro3', spyro3)):
    open(os.path.join(out, n + '.ram'), 'wb').write(f())

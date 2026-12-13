# Makes test data for the Crash pack (packs/crash): for each game, a 2 MB main-RAM dump laid out as packs/crash/data.js
# says, part way through the game. Nothing here comes from a real disc.
# usage: python3 tests/crash_fixture.py OUTDIR   -> OUTDIR/crash1.ram, crash2.ram, crash3.ram
# then:  node tests/pack_preview.js packs/crash 1 OUTDIR/crash1.ram OUT 540 960 --tap='pk-levels:[data-l="1"]'
import os, struct, sys

def w32(r, at, v): r[at:at + 4] = struct.pack('<I', v)
def setbits(r, at, bits):
    for b in bits: r[at + (b >> 3)] |= 1 << (b & 7)

def crash1():
    r = bytearray(2 << 20)
    w32(r, 0x618d0, 0x100)                            # in a level
    w32(r, 0x56710, 0x1c)                             # Temple Ruins (node 13)
    w32(r, 0x61948, 14)                               # map nodes 1-14 open
    w32(r, 0x618ec, 7 << 8); w32(r, 0x618f0, 1 << 8); w32(r, 0x618f4, 42 << 8)
    setbits(r, 0x61988, [1, 2, 4, 8, 10, 12])         # gems: Beach, Jungle Rollers, Boulders, Hog Wild, Up the Creek, Lost City (Green)
    setbits(r, 0x619ac, [10])                         # the Jaws of Darkness key (not yet possible this early: test data)
    w32(r, 0x61984, 40 << 8)                          # 40 boxes broken here
    crash = 0x80100000; w32(r, 0x566b4, crash)        # the Crash object: live lives, fruit and tokens
    f = crash - 0x80000000 + 0x160
    w32(r, f, 57 << 8); w32(r, f + 4, 8 << 8); w32(r, f + 32, 2 << 8)   # fruit 57, lives 8, Tawna 2
    return r

def crash2():
    r = bytearray(2 << 20)
    w32(r, 0x6cb70, 0x1b << 8)                        # Crash Crush (level 9)
    w32(r, 0x6cbd0, 6 << 8); w32(r, 0x6cbd8, 31 << 8); w32(r, 0x6cc68, 12 << 8)   # lives 6, fruit 31, 12 boxes here
    lv = [0x1e, 0x0e, 0x19, 0x1f, 0x18, 0x11, 0x20]   # warp room 1 and part of 2
    setbits(r, 0x6cda4, lv)                           # crystals
    setbits(r, 0x6cc28, [0x1e, 0x0e, 0x1f, 61])       # clear gems and the blue gem
    return r

def crash3():
    r = bytearray(2 << 20)
    w32(r, 0x68ef8, 0x0c << 8); w32(r, 0x68f3c, 0x100)   # Bone Yard
    w32(r, 0x68f58, 12 << 8); w32(r, 0x68f5c, 2 << 8); w32(r, 0x68f60, 73 << 8)
    lv = [0x0b, 0x0e, 0x0a, 0x0c, 0x19, 0x0f, 0x16, 0x15]   # warp room 1 and part of 2
    setbits(r, 0x6912c, lv)                           # crystals
    setbits(r, 0x68fb0, [0x0b, 0x0e, 0x0a, 0x19, 0x0f, 1, 59])   # clear gems, Bone Yard's second gem, the Green gem
    setbits(r, 0x68f64, lv + [0x06])                  # finished, Tiny Tiger beaten
    w32(r, 0x69178, 1)                                # Super Body Slam
    setbits(r, 0x691b4, [0x0b, 0x0a]); setbits(r, 0x691bc, [0x0a, 0x0e])   # Toad Village sapphire, Orient Express platinum, Under Pressure gold
    return r

out = sys.argv[1]; os.makedirs(out, exist_ok=True)
for name, f in (('crash1', crash1), ('crash2', crash2), ('crash3', crash3)):
    open(os.path.join(out, name + '.ram'), 'wb').write(f())
print('wrote', out)

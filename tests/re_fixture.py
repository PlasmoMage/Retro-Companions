# Makes test data for the Resident Evil pack (packs/re): a 2 MB main-RAM dump laid out as packs/re/data.js says, part
# way through Resident Evil 2 (Leon). Nothing here comes from a real disc.
# usage: python3 tests/re_fixture.py OUTDIR   -> OUTDIR/re2.ram
# then:  node tests/pack_preview.js packs/re 2 OUTDIR/re2.ram OUT 540 960 --tap=pk-items
import os, struct, sys

def re2():
    r = bytearray(2 << 20)
    struct.pack_into('<h', r, 0xc7e7a, 75)            # health 75: Caution (yellow)
    r[0xcc948] = 1; r[0xcc94a] = 0x03                 # stage 1 (ROOM2xxx), room 03
    inv = [(0x02, 13), (0x01, 1), (0x14, 30), (0x26, 1), (0x15, 7), (0x1e, 2), (0x00, 0), (0x83, 1)]
    for i, (k, n) in enumerate(inv): r[0xccb68 + 4 * i] = k; r[0xccb69 + 4 * i] = n
    r[0xccb68 + 40] = 0x2f; r[0xccb69 + 40] = 1       # the Lighter, in the special slot
    return r

out = sys.argv[1]; os.makedirs(out, exist_ok=True)
open(os.path.join(out, 're2.ram'), 'wb').write(re2())

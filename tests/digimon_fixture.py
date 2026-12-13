# Makes test data for the Digimon World pack (packs/digimon): a 2 MB main-RAM dump laid out as packs/digimon/data.js
# says, part way through the game. Nothing here comes from a real disc.
# usage: python3 tests/digimon_fixture.py OUTDIR   -> OUTDIR/digimon.ram
# then:  node tests/pack_preview.js packs/digimon 1 OUTDIR/digimon.ram OUT 540 960
import os, struct, sys

def setbits(r, at, bits):
    for b in bits: r[at + (b >> 3)] |= 1 << (b & 7)

r = bytearray(2 << 20)
r[0x1557e0:0x1557e8] = struct.pack('<4H', 212, 180, 151, 305)    # Offense, Defense, Speed, Brains
r[0x1557f0:0x1557f8] = struct.pack('<4H', 1840, 1260, 1312, 980)  # max HP, max MP, HP, MP
r[0x1557a8] = 5; r[0x155824] = 2                                 # partner number 5 (Greymon), two lives
r[0x12ceb4 + 5 * 0x34:0x12ceb4 + 5 * 0x34 + 8] = b'Greymon\0'      # the game's name table entry (test text)
r[0x138488:0x13848c] = struct.pack('<2h', 64, 35)                 # discipline, happiness
r[0x1384a2:0x1384a4] = struct.pack('<H', 32); r[0x1384aa:0x1384ac] = struct.pack('<H', 9)   # weight, age
r[0x134eb8:0x134ebc] = struct.pack('<I', 4321)                  # Bits
r[0x13d474:0x13d47e] = bytes([0, 38, 15, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff])   # sm.recovery, Meat, Off. Disk
r[0x13d492:0x13d49c] = bytes([3, 5, 1, 0, 0, 0, 0, 0, 0, 0])
r[0x1be032] = 14                                                 # prosperity
T = 0x1bdfcd
setbits(r, T, [724, 725, 731, 733, 737, 738, 745, 757])          # eight recruits: Betamon, Greymon, Numemon, ...
setbits(r, T, [650, 651, 652, 653, 657, 664, 665])               # seven chests: the Mansion attic and kitchen, ...
r[0x1bdfac] = 0x11; r[0x1bdfb9] = 0x20                           # cards: Player, Phoenixmon, one of the Greymon/Devimon pair
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
open(os.path.join(out, 'digimon.ram'), 'wb').write(r)
print('wrote', out)

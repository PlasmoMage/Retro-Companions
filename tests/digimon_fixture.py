# Makes test data for the Digimon pack (packs/digimon): 2 MB main-RAM dumps laid out as data.js (Digimon World) and
# data2.js (Digimon World 2) say, part way through each game. Nothing here comes from a real disc.
# usage: python3 tests/digimon_fixture.py OUTDIR   -> OUTDIR/digimon.ram, OUTDIR/digimon2.ram
# then:  node tests/pack_preview.js packs/digimon 1 OUTDIR/digimon.ram OUT 540 960   (game 2 with digimon2.ram)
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

def dw2text(s):                                                  # the game's letters: 0-9, A-Z, a-z, then 0xFF ends it
    m = {c: i for i, c in enumerate('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz')}
    m.update({' ': 0xfd, '-': 0x49, '.': 0x55})
    return bytes(m[c] for c in s) + b'\xff'

r = bytearray(2 << 20)
r[0x5e628:0x5e62c] = struct.pack('<I', 2750)                     # Bits
r[0x5e644:0x5e64c] = struct.pack('<4H', 900, 1400, 610, 1000)    # beetle HP now, most, EP now, most
place = dw2text('Sky Domain3F')[:-1]; r[0x5e3e1] = len(place); r[0x5e3e2:0x5e3e2 + len(place)] = place
r[0x5e64c:0x5e654] = struct.pack('<4H', 0xeb, 0x1e, 0x31, 0x55)  # four parts, as item numbers (names come from data2.js)
r[0x5e686:0x5e690] = struct.pack('<5H', 0x78, 0x78, 0x7b, 0xc1, 0xa6)   # HP Disk-1 x2, MP Disk-1, Card Game, Fire Blast
for i, (sp, lv, exp, hp, mp, st, nick) in enumerate([(61, 31, 15400, (340, 300), (310, 120), (140, 110, 80), 'RAIN'),
                                                     (186, 29, 12020, (320, 0), (350, 350), (100, 95, 88), 'PETAL')]):
    b = 0x5e704 + i * 0x5c
    r[b + 1] = sp; r[b + 0xd] = lv; r[b + 0x10:b + 0x14] = struct.pack('<I', exp)
    r[b + 0x14:b + 0x22] = struct.pack('<7H', hp[0], hp[1], mp[0], mp[1], *st)
    n = dw2text(nick); r[b + 0x4c:b + 0x4c + len(n)] = n
open(os.path.join(out, 'digimon2.ram'), 'wb').write(r)
print('wrote', out)

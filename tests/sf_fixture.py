# Makes test data for the Shining Force pack (packs/sf): for each game, a made-up "ROM" (zeros, a Genesis header with
# the game's serial, and name tables at the USA ROM's offsets, written the way the game stores them) and a 64 KB work-RAM
# dump laid out as packs/sf/data.js says. Nothing here comes from a real ROM.
# usage: python3 tests/sf_fixture.py OUTDIR   -> OUTDIR/sf1.md, sf1.ram, sf2.md, sf2.ram
# then:  node tests/pack_preview.js packs/sf 2 OUTDIR/sf2.ram OUT 540 960 --rom=OUTDIR/sf2.md --tap='pk-force:[data-m="0"]'
import os, struct, sys

def table(entries, sep):
    out = b''
    for e in entries:
        t = e.replace(' ', chr(sep), 1).encode() if ' ' in e else e.encode()
        out += bytes([len(t)]) + t
    return out + b'\xff'

def rom(serial, tables):
    r = bytearray(2 << 20)
    r[0x100:0x110] = b'SEGA GENESIS    '
    r[0x180:0x180 + len(serial)] = serial.encode()
    for at, data in tables: r[at:at + len(data)] = data
    return r

ITEMS = ['Medical Herb', 'Healing Seed', 'Antidote', 'Angel Wing', 'Fairy Powder', 'Power Potion', 'Defense Potion',
         'Short Sword', 'Middle Sword', 'Long Sword', 'Wooden Staff', 'Power Ring', 'Speed Ring']
CLASSES = ['SDMN', 'KNTE', 'WARR', 'MAGE', 'PRST', 'ACHR', 'BDMN']
SPELLS = ['HEAL', 'AURA', 'DETOX', 'BOOST', 'SLOW', 'ATTACK', 'DISPEL', 'MUDDLE', 'DESOUL', 'SLEEP', 'EGRESS', 'BLAZE']

def name(s): return s.encode().ljust(10, b'\0')

def sf2():
    m = bytearray(0x10000)
    def member(i, nm, cls, lv, hp, hpm, mp, mpm, stats, items, spells, status=0, exp=0):
        a = 0xE800 + 56 * i
        m[a:a + 10] = name(nm); m[a + 10] = cls; m[a + 11] = lv
        struct.pack_into('>HHBB', m, a + 12, hpm, hp, mpm, mp)
        for k, v in enumerate(stats): m[a + 18 + 2 * k] = v; m[a + 19 + 2 * k] = v   # base and current
        for k in range(4): struct.pack_into('>H', m, a + 32 + 2 * k, items[k] if k < len(items) else 0x7F)
        for k in range(4): m[a + 40 + k] = spells[k] if k < len(spells) else 0x3F
        struct.pack_into('>H', m, a + 44, status); m[a + 48] = exp
    member(0, 'Bowie', 0, 6, 18, 22, 0, 0, [12, 9, 8, 6], [0x80 | 8, 0], [], exp=42)
    member(1, 'Sarah', 4, 5, 9, 15, 7, 12, [6, 5, 7, 5], [0x80 | 10, 0, 1], [0x40 | 0, 3], status=0x0002, exp=77)
    member(2, 'Chester', 1, 5, 20, 20, 0, 0, [11, 10, 6, 7], [0x80 | 7], [], exp=13)
    member(3, 'Jaha', 2, 4, 16, 19, 0, 0, [10, 12, 4, 4], [0x8000 | 9], [], exp=90)
    m[0xF686] = 0xF0                       # flags 0-3: joined
    m[0xF686 + 4] = 0xE0                   # flags 32-34: in the battle party
    struct.pack_into('>L', m, 0xF600, 1234)
    m[0xF604 + 5] = 0x20                   # Deals: 2 of item 10 (even: upper half)
    m[0xF604 + 5] |= 0x01                  # and 1 of item 11 (odd: lower half)
    struct.pack_into('>H', m, 0xF644, 4)
    m[0xF646:0xF646 + 64] = b'\x7f' * 64
    m[0xF646:0xF646 + 4] = bytes([0, 0, 3, 12])
    struct.pack_into('>L', m, 0xDF1E, 3725)
    return m, rom('GM MK-1315 -00', [(0x1796E, table(ITEMS, 13)), (0x17F3E, table(CLASSES, 13)), (0xF9C4, table(SPELLS, 13))])

def sf1():
    m = bytearray(0x10000)
    m[0x9C00] = 2
    def member(i, nm, cls, lv, hp, hpm, mp, mpm, stats, items, spells, status=0, exp=0):
        a = 0x9C92 + 40 * i
        m[a:a + 10] = name(nm); m[a + 10] = cls; m[a + 11] = lv
        m[a + 12:a + 16] = bytes(stats); m[a + 16] = 2; m[a + 17] = exp
        struct.pack_into('>HHBBH', m, a + 18, hpm, hp, mpm, mp, status)
        for k in range(4): m[a + 26 + k] = items[k] if k < len(items) else 63
        for k in range(4): m[a + 30 + k] = spells[k] if k < len(spells) else 63
    member(0, 'Max', 0, 3, 14, 16, 0, 0, [7, 5, 6, 6], [0x80 | 7, 0], [], exp=40)
    member(1, 'Mae', 1, 2, 12, 12, 0, 0, [8, 6, 5, 7], [0x80 | 8], [], exp=5)
    member(3, 'Ken', 1, 2, 3, 13, 0, 0, [7, 7, 4, 7], [0x40 | 7], [], status=0x0001, exp=61)
    member(5, 'Tao', 3, 2, 10, 10, 8, 8, [4, 4, 5, 5], [10], [0x40 | 11], exp=30)
    struct.pack_into('>L', m, 0x9C8A, (1 << 0) | (1 << 1) | (1 << 3) | (1 << 5))
    struct.pack_into('>L', m, 0x9C8E, 560)
    m[0xA18A:0xA18A + 12] = bytes([0, 1, 5] + [0xFF] * 9)
    m[0xA196 + 6] = 0x10                    # Deals: 1 of item 12
    return m, rom('GM MK-1312 -00', [(0x25640, table(ITEMS, 9)), (0x25D6C, table(CLASSES, 9)), (0x26404, table(SPELLS, 9))])

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
for n, (ram, r) in (('sf1', sf1()), ('sf2', sf2())):
    open(os.path.join(out, n + '.ram'), 'wb').write(ram)
    open(os.path.join(out, n + '.md'), 'wb').write(r)

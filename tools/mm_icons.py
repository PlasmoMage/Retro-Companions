#!/usr/bin/env python3
"""Copies the Mega Man packs' shared CSS (the Stage Board's bars, panels and icons, written in packs/mm/style.css) into the
other Mega Man packs' style.css, above their own part (after the line "/* ---- this pack ---- */"). Edit the shared part in
packs/mm/style.css, then run this. GPL-3.0-or-later.
usage: python3 tools/mm_icons.py"""
import os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
MARK = '/* ---- this pack ---- */'
PACKS = ['mmx', 'mmz', 'mmzx', 'mmbn', 'mmsf', 'mml', 'mmcl']

src = open(os.path.join(ROOT, 'packs/mm/style.css')).read()
shared = src.split(MARK)[0].rstrip('\n') + '\n'
shared = shared.replace('The Stage Board (Mega Man pack)', 'Copied from packs/mm/style.css by tools/mm_icons.py: the Stage Board (Mega Man pack)', 1)
for p in PACKS:
    f = os.path.join(ROOT, 'packs', p, 'style.css')
    own = ''
    if os.path.exists(f):
        cur = open(f).read()
        own = cur.split(MARK, 1)[1].lstrip('\n') if MARK in cur else cur
    open(f, 'w').write(shared + '\n' + MARK + '\n' + own)
    print('%s: shared CSS copied' % p)

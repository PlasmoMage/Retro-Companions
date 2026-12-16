#!/usr/bin/env python3
"""Writes the tab icons into assets/themes.css, between the "icons:" markers. GPL-3.0-or-later.

The icons are drawn here, by hand: smooth ones as SVG paths (24x24) and pixel ones (Retro Pixel theme) as 12x12 bitmaps.
Each becomes a data: SVG used as a CSS mask, so it takes the colour of the text around it (the page's
Content-Security-Policy allows data: images; nothing is loaded from the web). A pack names one per page:
{"id": "inv", "label": "ITEMS", "icon": "items"}. The names are ICONS below; gear is the settings tab's own.
usage: python3 tools/theme_icons.py"""
import os, re, urllib.parse

S = 'fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'
SMOOTH = {
    # status: a star
    'status': '<path d="M12 2.5l2.9 6.2 6.6.7-5 4.6 1.4 6.6L12 17.3l-5.9 3.3 1.4-6.6-5-4.6 6.6-.7z"/>',
    # items: a chest with its lid, band and lock
    'items': '<path fill-rule="evenodd" d="M4 9.5C4 5.8 7 4 12 4s8 1.8 8 5.5zM3 11h18v9.5H3zM10.4 12.5v4h3.2v-4z"/>',
    # guide: an open book
    'guide': '<path d="M2 5.5c3.2-1.3 6.2-1 9 1.2v13.6c-2.8-2-5.8-2.4-9-1.2zM22 5.5c-3.2-1.3-6.2-1-9 1.2v13.6c2.8-2 5.8-2.4 9-1.2z"/>',
    # help: a question mark in a ring
    'help': '<circle cx="12" cy="12" r="9.6" %s/><path d="M9.2 9.4a2.9 2.9 0 1 1 4.1 2.7c-.9.4-1.3 1-1.3 1.9v.4" %s/>'
            '<circle cx="12" cy="17.6" r="1.4"/>' % (S, S),
    # map: a folded map
    'map': '<path d="M3 6.2l6-2.2 6 2.2 6-2.2v13.8l-6 2.2-6-2.2-6 2.2zM9 4v13.8M15 6.2V20" %s/>' % S,
    # list: a checklist
    'list': '<path d="M3.5 6.5l1.6 1.6 3-3.2M3.5 12.5l1.6 1.6 3-3.2M3.5 18.5l1.6 1.6 3-3.2M11 7h9.5M11 13h9.5M11 19h9.5" %s/>' % S,
    # gear: the settings tab
    'gear': '<g transform="translate(12 12)">' + ''.join('<rect x="-1.9" y="-11" width="3.8" height="5" rx=".6" transform="rotate(%d)"/>' % a
                                                       for a in range(0, 360, 45)) +
            '<circle r="6.6" fill="none" stroke="#000" stroke-width="3.2"/><circle r="2.2"/></g>',
}
PIXEL = {        # 12x12, '#' is drawn
    'status': ['.....##.....', '.....##.....', '....####....', '############', '.##########.', '..########..',
               '...######...', '...######...', '..###..###..', '..##....##..', '.##......##.', '............'],
    'items':  ['............', '..########..', '.##########.', '############', '############', '.....##.....',
               '#####..#####', '#####..#####', '############', '############', '############', '............'],
    'guide':  ['............', '###......###', '####....####', '#####..#####', '#####..#####', '#####..#####',
               '#####..#####', '#####..#####', '#####..#####', '.####..####.', '...##..##...', '............'],
    'help':   ['...######...', '..##....##..', '..##....##..', '........##..', '.......##...', '.....###....',
               '.....##.....', '.....##.....', '............', '.....##.....', '.....##.....', '............'],
    'map':    ['............', '###...##....', '#.###.#.###.', '#...###...##', '#...#.#...##', '#...#.#...##',
               '#...#.#...##', '#...#.#...##', '#...#.#...##', '###.#.###.##', '..###...####', '............'],
    'list':   ['............', '.......#####', '##..........', '.##..#######', '..#.........', '.......#####',
               '##..........', '.##..#######', '..#.........', '.......#####', '............', '............'],
    'gear':   ['.....##.....', '..#.####.#..', '.##########.', '..###..###..', '.###....###.', '####....####',
               '####....####', '.###....###.', '..###..###..', '.##########.', '..#.####.#..', '.....##.....'],
}
ICONS = ['status', 'items', 'guide', 'help', 'map', 'list']


def pixel_path(rows):
    d = []
    for y, r in enumerate(rows):
        for m in re.finditer(r'#+', r): d.append('M%d %dh%dv1h-%dz' % (m.start(), y, len(m.group()), len(m.group())))
    return '<path d="%s"/>' % ''.join(d)


def data(svg, box):
    s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d"%s>%s</svg>' % (box, box, ' shape-rendering="crispEdges"' if box == 12 else '', svg)
    return 'url("data:image/svg+xml,%s")' % urllib.parse.quote(s, safe=' /=:<>.-,')


def block():
    out = ['/* icons: written by tools/theme_icons.py from its drawings; edit there, not here */']
    for n in ICONS + ['gear']: out.append('.ic-%s{--ic:%s}' % (n, data(SMOOTH[n], 24)))
    for n in ICONS + ['gear']: out.append('[data-theme=pixel] .ic-%s{--ic:%s}' % (n, data(pixel_path(PIXEL[n]), 12)))
    out.append('/* icons: end */')
    return '\n'.join(out)


if __name__ == '__main__':
    for n, rows in PIXEL.items(): assert len(rows) == 12 and all(len(r) == 12 for r in rows), n
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'themes.css')
    css = open(f).read()
    new, k = re.subn(r'/\* icons: written.*?/\* icons: end \*/', lambda m: block(), css, flags=re.S)
    assert k == 1, 'no icons block in assets/themes.css'
    open(f, 'w').write(new)
    print('icons written: %s (and gear)' % ' '.join(ICONS))

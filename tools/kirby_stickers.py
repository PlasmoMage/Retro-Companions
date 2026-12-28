#!/usr/bin/env python3
"""Draws the Kirby album's stickers and silhouettes (plain shapes, no character art) and writes them as CSS into the
kirby and kcl packs' style.css, between the "stickers:" markers; also copies packs/kirby/album.js and the album's CSS
block to packs/kcl, so both packs show the same album. Edit the drawings here, not the CSS. GPL-3.0-or-later.
usage: python3 tools/kirby_stickers.py"""
import os, re, urllib.parse

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

# name: (fill colour, SVG drawing on a 48x48 grid using {f} for the fill; the white sticker edge is added around it)
SH = {
    'star': ('#ffd23f', '<path d="M24 3l6.2 13.4 14.6 1.6-10.9 9.9 3.1 14.4L24 35 11 42.3l3.1-14.4L3.2 18l14.6-1.6z" fill="{f}"/>'),
    'heart': ('#ff6fa3', '<path d="M24 42C10 32 4 24.5 4 16.5 4 9.5 9 5 15 5c4 0 7 2 9 5.2C26 7 29 5 33 5c6 0 11 4.5 11 11.5C44 24.5 38 32 24 42z" fill="{f}"/>'),
    'shard': ('#7fd3ff', '<path d="M24 3l12 15-12 27-12-27z" fill="{f}"/><path d="M24 3v42M12 18h24" stroke="#3a9bd6" stroke-width="1.5" fill="none"/>'),
    'mirror': ('#b9a3ff', '<path d="M10 7l26-3 8 16-14 24-24-14z" fill="{f}"/><path d="M15 14l14-2M14 19l6-1" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>'),
    'crown': ('#ffc94a', '<path d="M6 36L8 13l9 10 7-15 7 15 9-10 2 23z" fill="{f}"/><rect x="6" y="34" width="36" height="7" rx="2" fill="#e8a21f"/><circle cx="24" cy="27" r="3" fill="#ff5a8a"/>'),
    'flag': ('#ff5a5a', '<rect x="10" y="5" width="4" height="39" rx="2" fill="#8a5a3a"/><path d="M14 7c8-4 14 6 26 2v16c-12 4-18-6-26-2z" fill="{f}"/>'),
    'paw': ('#d49a6a', '<ellipse cx="24" cy="31" rx="11" ry="9.5" fill="{f}"/><circle cx="11" cy="20" r="4.6" fill="{f}"/><circle cx="19" cy="12" r="4.6" fill="{f}"/><circle cx="29" cy="12" r="4.6" fill="{f}"/><circle cx="37" cy="20" r="4.6" fill="{f}"/>'),
    'pad': ('#8ad16b', '<rect x="3" y="13" width="42" height="23" rx="11" fill="{f}"/><path d="M11 24h8M15 20v8" stroke="#2f6b1f" stroke-width="3" stroke-linecap="round"/><circle cx="31" cy="22" r="2.6" fill="#ff5a8a"/><circle cx="37" cy="27" r="2.6" fill="#ffd23f"/>'),
    'drop': ('url(#rb)', '<defs><linearGradient id="rb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6f6f"/><stop offset=".3" stop-color="#ffd23f"/><stop offset=".55" stop-color="#7ddc6b"/><stop offset=".8" stop-color="#6fb8ff"/><stop offset="1" stop-color="#b28cff"/></linearGradient></defs><path d="M24 4c8 12 14 19 14 27 0 8-6 13-14 13s-14-5-14-13c0-8 6-15 14-27z" fill="{f}"/>'),
    'chest': ('#d9933d', '<path d="M6 20c0-8 8-12 18-12s18 4 18 12z" fill="#e8a54d"/><rect x="5" y="20" width="38" height="21" rx="3" fill="{f}"/><rect x="21" y="18" width="6" height="10" rx="1.5" fill="#ffd23f"/>'),
    'medal': ('#ffcf3a', '<path d="M15 3h7l4 14h-7zM33 3h-7l-4 14h7z" fill="#ff6fa3"/><circle cx="24" cy="30" r="13" fill="{f}"/><path d="M24 22l2.4 5 5.4.6-4 3.7 1.1 5.4-4.9-2.8-4.9 2.8 1.1-5.4-4-3.7 5.4-.6z" fill="#fff6c9"/>'),
    'planet': ('#9fdc7c', '<circle cx="24" cy="24" r="14" fill="{f}"/><ellipse cx="24" cy="26" rx="22" ry="6.5" fill="none" stroke="#ffd23f" stroke-width="3.5" transform="rotate(-15 24 26)"/><circle cx="19" cy="19" r="3" fill="#c9f0b2"/>'),
    'sun': ('#ffb53b', '<g stroke="{f}" stroke-width="4" stroke-linecap="round"><path d="M24 2v7M24 39v7M2 24h7M39 24h7M8.4 8.4l5 5M34.6 34.6l5 5M8.4 39.6l5-5M34.6 13.4l5-5"/></g><circle cx="24" cy="24" r="11" fill="{f}"/>'),
    'cube': ('#6ec6ff', '<path d="M24 4l18 9-18 9-18-9z" fill="#a9e1ff"/><path d="M6 13l18 9v22L6 35z" fill="{f}"/><path d="M42 13L24 22v22l18-9z" fill="#3fa2e6"/>'),
    'puzzle': ('#a77bff', '<path d="M8 14h9c-2-7 12-7 10 0h9v9c7-2 7 12 0 10v9H27c2-7-12-7-10 0H8v-9c7 2 7-12 0-10z" fill="{f}"/>'),
    'key': ('#ffcf3a', '<circle cx="15" cy="15" r="10" fill="{f}"/><circle cx="15" cy="15" r="4" fill="#fff"/><path d="M21 21l20 20M33 33l-5 5M38 38l-4 4" stroke="{f}" stroke-width="6" stroke-linecap="round"/>'),
    'bead': ('#ff8fd0', '<circle cx="24" cy="24" r="17" fill="{f}"/><circle cx="24" cy="24" r="5.5" fill="#fff"/><path d="M14 17c3-4 7-6 11-6" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>'),
    'sphere': ('#6fe0d0', '<circle cx="24" cy="24" r="17" fill="{f}"/><g fill="#2aa596"><circle cx="24" cy="10" r="3"/><circle cx="24" cy="38" r="3"/><circle cx="10" cy="24" r="3"/><circle cx="38" cy="24" r="3"/></g><circle cx="24" cy="24" r="6" fill="#d2fff8"/>'),
    'wing': ('#ffd23f', '<path d="M2 19h12M4 27h10M6 35h9" stroke="#ff8fbf" stroke-width="3.5" stroke-linecap="round"/><path d="M31 5l4.6 10 11 1.2-8.2 7.4 2.3 10.8L31 29l-9.7 5.5 2.3-10.8-8.2-7.4 11-1.2z" fill="{f}"/>'),
    'apple': ('#ff4b4b', '<path d="M24 14c-6-4-18-3-18 11 0 10 7 19 13 19 3 0 4-1 5-1s2 1 5 1c6 0 13-9 13-19 0-14-12-15-18-11z" fill="{f}"/><path d="M24 14c0-4 2-8 5-10M26 9c4-4 10-3 12-1-3 3-8 4-12 1z" stroke="#7a4a2a" stroke-width="2" fill="#46b04a"/>'),
    'trophy': ('#ffcf3a', '<path d="M13 5h22v10c0 9-5 15-11 15s-11-6-11-15z" fill="{f}"/><path d="M13 9H5c0 8 4 12 9 12M35 9h8c0 8-4 12-9 12" stroke="{f}" stroke-width="3.5" fill="none"/><rect x="21" y="29" width="6" height="7" fill="#e8a21f"/><rect x="13" y="36" width="22" height="7" rx="2" fill="#e8a21f"/>'),
    'bow': ('#ff7aa8', '<path d="M24 22L6 10c-4 6-4 18 0 24zM24 22l18-12c4 6 4 18 0 24z" fill="{f}"/><path d="M20 24l-6 18 6-3 4 5zM28 24l6 18-6-3-4 5z" fill="#ff5a8a"/><circle cx="24" cy="22" r="5" fill="#ff5a8a"/>'),
}
EDGE = '#ffffff'


def svg(body, fill, silhouette):
    inner = body.replace('{f}', fill)
    if silhouette:
        inner = re.sub(r'<defs>.*?</defs>', '', inner)
        inner = re.sub(r'fill="(?!none)[^"]*"', 'fill="#ece4f7"', inner)
        inner = re.sub(r'stroke="(?!none)[^"]*"', 'stroke="#ece4f7"', inner)
        out = ('<g fill="none" stroke="#8a63c2" stroke-width="2.2" stroke-dasharray="3.5 2.5" stroke-linejoin="round">%s</g>%s' %
               (re.sub(r'fill="#ece4f7"', 'fill="none"', inner).replace('stroke="#ece4f7"', 'stroke="#8a63c2"'), inner))
    else:
        edge = re.sub(r'<defs>.*?</defs>', '', body.replace('{f}', EDGE))
        edge = re.sub(r'fill="(?!none)[^"]*"', 'fill="%s"' % EDGE, edge)
        out = ('<g stroke="%s" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">%s</g>%s'
               '<ellipse cx="15" cy="13" rx="5" ry="3" fill="#fff" opacity=".45" transform="rotate(-30 15 13)"/>' % (EDGE, edge, inner))
    s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 54 54">%s</svg>' % out
    return 'url("data:image/svg+xml,%s")' % urllib.parse.quote(s, safe=' =:/,.-()')


def css():
    lines = ['/* stickers: written by tools/kirby_stickers.py from its drawings; edit there, not here */']
    for name, (fill, body) in SH.items():
        lines.append('.kst-%s{--st:%s;--si:%s}' % (name, svg(body, fill, False), svg(body, fill, True)))
    lines.append('/* stickers: end */')
    return '\n'.join(lines)


def put(path, block, start, end):
    s = open(path).read()
    i, j = s.find(start), s.find(end)
    s = s[:i] + block + s[j + len(end):] if i >= 0 and j > i else s.rstrip('\n') + '\n' + block + '\n'
    open(path, 'w').write(s)


def main():
    kirby, kcl = os.path.join(ROOT, 'packs', 'kirby'), os.path.join(ROOT, 'packs', 'kcl')
    block = css()
    for d in (kirby, kcl):
        put(os.path.join(d, 'style.css'), block, '/* stickers: written', '/* stickers: end */')
    # the album's own CSS (between "album:" markers) and script are kept in packs/kirby and copied to kcl
    s = open(os.path.join(kirby, 'style.css')).read()
    a, b = s.find('/* album: '), s.find('/* album: end */')
    if a >= 0 and b > a:
        put(os.path.join(kcl, 'style.css'), s[a:b + len('/* album: end */')], '/* album: ', '/* album: end */')
    open(os.path.join(kcl, 'album.js'), 'w').write(open(os.path.join(kirby, 'album.js')).read())
    print('stickers: %d shapes; album copied to packs/kcl' % len(SH))


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Checks every theme's text colours against WCAG 2 AA (4.5:1 for text; none of the page's text is large enough for 3:1)
on the backgrounds the page puts them on, and lists the ratios. Reads the variables from assets/themes.css, and the few
fixed colours of each theme's frame from FRAME below (keep them in step with themes.css). GPL-3.0-or-later.
usage: python3 tests/theme_contrast.py [--md]     (--md: a Markdown table per theme)   exit 1 if any pair fails"""
import os, re, sys

CSS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'themes.css')
THEMES = ['gothic', 'pixel', 'neon', 'grimoire', 'slate', 'sticker', 'hunter', 'crystal', 'crystal-journal', 'crystal-workbench', 'visor', 'visor-command', 'visor-atlas', 'gothic-cabinet', 'gothic-fieldbook', 'gothic-section', 'adventurer', 'weyard']
NAMES = {'gothic': 'Gothic Classic', 'pixel': 'Retro Pixel', 'neon': 'Arcade Neon', 'grimoire': 'Arcane Grimoire', 'slate': 'Modern Slate', 'sticker': 'Sticker Album', 'hunter': 'Hunter Console', 'crystal': 'Crystal Menu', 'crystal-journal': 'Crystal Menu, journal', 'crystal-workbench': 'Crystal Menu, workbench', 'visor': 'Visor HUD', 'visor-command': 'Visor HUD, command', 'visor-atlas': 'Visor HUD, atlas', 'gothic-cabinet': 'Gothic Classic, cabinet', 'gothic-fieldbook': 'Gothic Classic, fieldbook', 'gothic-section': 'Gothic Classic, cross-section', 'adventurer': "Adventurer's Slate", 'weyard': 'Weyard Atlas'}
HUES = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink']
# (what, text, background): a name is a variable, '#...' a colour; 'text@0.8' is the text at 80% opacity (button <small>)
PAIRS = [
    ('text', 'fg', 'bg'), ('text in a card', 'fg', 'panel'), ('button', 'btn-fg', 'btn'), ('button, small line', 'btn-fg@0.8', 'btn'),
    ('button or pill on', 'on-fg', 'on'), ('secondary', 'dim', 'bg'), ('secondary in a card', 'dim', 'panel'),
    ('off', 'mute', 'bg'), ('off in a card', 'mute', 'panel'), ('off on a button', 'mute', 'btn'),
    ('title in a card', 'accent', 'panel'), ('title on the page', 'accent', 'bg'), ('accent on a button', 'accent', 'btn'),
    ('game name with no box art', 'accent', 'art'),
    ('heading', 'head', 'bg'), ('heading in a card', 'head', 'panel'),
    ('warning', 'warn', 'bg'), ('warning in a card', 'warn', 'panel'), ('error', 'bad', 'bg'), ('error in a card', 'bad', 'panel'),
    ('title bar', 'bar-fg', 'bar'), ('name in the title bar', 'bar-title', 'bar'),
] + [(h, h, 'bg') for h in HUES] + [(h + ' in a card', h, 'panel') for h in HUES] + [('text on ' + h, 'on-hue', h) for h in HUES]
# the frame's own colours, where a theme draws the bars' buttons itself (themes.css)
FRAME = {
    'grimoire': [('bar button', '#f3e2bf', '#6b4428'), ('bar button on', '#2a170c', '#d9a441'), ('name on the leather (lighter end)', '#f0c868', '#5a3620')],
    'sticker': [('tab', '#2b2440', '#ffe48a'), ('heading on the yellow tape', '#2b2440', '#ffe48a')],
    'crystal': [('tab on the bar', 'bar-fg', 'bar'), ('open tab (light end)', 'on-fg', 'on-hi')],
    'crystal-journal': [('tab on the bar', 'bar-fg', 'bar'), ('open tab (light end)', 'on-fg', 'on-hi')],
    'crystal-workbench': [('tab on the bar', 'bar-fg', 'bar'), ('open tab (light end)', 'on-fg', 'on-hi')],
    'visor': [('open tab', 'on-fg', 'on'), ('tab on the bar', 'bar-fg', 'btn')],
    'visor-command': [('open tab', 'on-fg', 'on'), ('tab on the bar', 'bar-fg', 'btn')],
    'visor-atlas': [('open tab', 'on-fg', 'on'), ('tab on the bar', 'bar-fg', 'btn')],
    'adventurer': [('open tab', 'on-fg', 'on'), ('tab on the strip', 'btn-fg', 'tabbar'), ('title-bar button', 'bar-fg', '#e6eae2')],
    'weyard': [('open tab', '#172a42', '#f4e6c4'), ('tab on the bar', 'bar-fg', 'tabbar'), ('title-bar button', 'bar-fg', '#223a5c'), ('bar title', 'bar-title', 'bar')],
    'hunter': [('tab', '#eaf6ff', '#0d2238'), ('open tab (gold, darker end)', '#08131f', '#f0a800'), ('title on the bar (lighter end)', '#eaf6ff', '#0f2a45')],
}
# a theme whose page has a CSS image over --bg: the darkest point of it, for dark text (grimoire's parchment)
BG_SHADE = {'weyard': [('#a07030', .2), ('#6e4c1e', .14)], 'grimoire': [('#b08040', .22), ('#78501e', .13)], 'sticker': [('#be5a82', .07)], 'crystal-journal': [('#b08840', .18)]}


def parse():
    css = open(CSS).read()
    out = {}
    for m in re.finditer(r'([^{}]*)\{([^{}]*)\}', css):
        sel = m.group(1)
        for t in THEMES:
            base, _, mood = t.partition('-')                # a mood: [data-theme=crystal][data-mood=journal]
            pat = r'\[data-theme=%s\]\[data-mood=%s\]\s*$' % (base, mood) if mood else r'\[data-theme=%s\]\s*$' % t
            if re.search(pat, sel.strip()) or (t == 'slate' and ':root' in sel):
                d = out.setdefault(t, {})
                for k, v in re.findall(r'--([a-z\-]+):([^;]+);', m.group(2)): d[k] = v.strip()
    return out


def rgb(c):
    c = c.lstrip('#')
    if len(c) == 3: c = ''.join(x * 2 for x in c)
    return tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))


def mix(a, b, f):  # a over b at opacity f
    return tuple(x * f + y * (1 - f) for x, y in zip(a, b))


def lum(c):
    f = lambda x: x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4
    r, g, b = map(f, c)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def main():
    md = '--md' in sys.argv
    V = parse()
    fails = 0
    for t in THEMES:
        v = dict(V['slate']); v.update(V.get(t.partition('-')[0], {})); v.update(V.get(t, {}))

        def col(name):
            s = v[name] if not name.startswith('#') else name
            while s.startswith('var(--'): s = v[s[6:-1]]
            return rgb(s)

        rows = []
        for what, fg, bg in PAIRS + FRAME.get(t, []):
            a = float(fg.split('@')[1]) if '@' in fg else 1
            b = col(bg)
            backs = [b]
            if bg == 'bg' and t in BG_SHADE:
                d = b
                for c, f in BG_SHADE[t]: d = mix(rgb(c), d, f)
                backs.append(d)
            r = min(ratio(mix(col(fg.split('@')[0]), x, a), x) for x in backs)
            ok = r >= 4.5
            fails += not ok
            rows.append((what, fg, bg, r, ok))
        if md:
            print('\n#### %s\n\n| Text | On | Ratio |\n|---|---|---|' % NAMES[t])
            for what, fg, bg, r, ok in rows: print('| %s (`%s`) | `%s` | %.1f%s |' % (what, fg, bg, r, '' if ok else ' FAILS'))
        else:
            worst = min(rows, key=lambda x: x[3])
            print('%-15s %d pairs, lowest %.2f (%s), %s' % (NAMES[t], len(rows), worst[3], worst[0], 'all pass' if all(x[4] for x in rows) else
                  'FAIL: ' + ', '.join('%s %.2f' % (x[0], x[3]) for x in rows if not x[4])))
    sys.exit(1 if fails else 0)


main()

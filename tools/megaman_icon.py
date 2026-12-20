#!/usr/bin/env python3
"""Mega Man Companion launcher icon, drawn from shapes only (no character art, no logos): a gold-framed rounded square
on a blue circuit-board field, a segmented vertical life bar on the left and a charged buster shot on the right.
usage: python3 tools/megaman_icon.py franchises/megaman-icon  (writes mipmap-*/ic_launcher.png there, and a 512px
preview one folder up: move or delete it, it is not part of the app)"""
import os, sys, math, random
from PIL import Image, ImageDraw, ImageFilter

S = 1024
def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(len(a)))

def draw():
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    R = 210                                                       # corner radius of the outer frame
    mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle([16, 16, S - 16, S - 16], R, fill=255)
    # gold frame: vertical gradient
    gold = Image.new('RGBA', (S, S))
    gd = ImageDraw.Draw(gold)
    for y in range(S):
        t = y / S
        c = lerp((255, 230, 130), (196, 130, 30), t * 2) if t < .5 else lerp((196, 130, 30), (255, 214, 100), (t - .5) * 2)
        gd.line([(0, y), (S, y)], fill=c + (255,))
    img.paste(gold, (0, 0), mask)
    # inner field: deep blue radial gradient
    inner = [74, 74, S - 74, S - 74]
    imask = Image.new('L', (S, S), 0); ImageDraw.Draw(imask).rounded_rectangle(inner, R - 58, fill=255)
    field = Image.new('RGBA', (S, S))
    fd = ImageDraw.Draw(field)
    cx, cy = S * .58, S * .45
    for r in range(int(S * .75), 0, -4):
        t = r / (S * .75)
        fd.ellipse([cx - r, cy - r, cx + r, cy + r], fill=lerp((40, 120, 235), (6, 18, 64), t) + (255,))
    # circuit traces
    rnd = random.Random(7)
    for _ in range(46):
        x, y = rnd.randrange(90, S - 90), rnd.randrange(90, S - 90)
        pts = [(x, y)]
        for _ in range(rnd.randrange(2, 5)):
            d = rnd.choice([(1, 0), (0, 1), (-1, 0), (0, -1), (1, 1), (-1, 1)])
            L = rnd.randrange(40, 150)
            x, y = x + d[0] * L, y + d[1] * L; pts.append((x, y))
        col = (70, 170, 255, 120)
        fd.line(pts, fill=col, width=5)
        ex, ey = pts[-1]; fd.ellipse([ex - 9, ey - 9, ex + 9, ey + 9], outline=col, width=4)
    img.paste(field, (0, 0), imask)
    d = ImageDraw.Draw(img)
    # thin bright edge inside the frame
    d.rounded_rectangle(inner, R - 58, outline=(255, 240, 170, 255), width=6)

    # life bar: dark capsule with 14 cyan-white segments, a few empty at the top
    bx0, by0, bx1, by1 = 170, 210, 300, 830
    d.rounded_rectangle([bx0 - 14, by0 - 14, bx1 + 14, by1 + 14], 40, fill=(16, 16, 28, 255), outline=(240, 240, 255, 255), width=10)
    n = 14; gap = 8; h = (by1 - by0 - gap * (n - 1)) / n
    for i in range(n):
        y1 = by1 - i * (h + gap); y0 = y1 - h
        full = i < 11
        c = (255, 236, 120, 255) if full else (60, 60, 80, 255)
        d.rectangle([bx0 + 12, y0, bx1 - 12, y1], fill=c)
        if full: d.rectangle([bx0 + 12, y0, bx1 - 12, y0 + h * .35], fill=(255, 252, 220, 255))

    # charged shot: glow, rings, core
    glow = Image.new('RGBA', (S, S), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
    sx, sy = 640, 520
    for r, a in ((300, 70), (240, 110), (190, 160)):
        gd.ellipse([sx - r, sy - r, sx + r, sy + r], fill=(80, 220, 255, a))
    glow = glow.filter(ImageFilter.GaussianBlur(40))
    img = Image.alpha_composite(img, Image.composite(glow, Image.new('RGBA', (S, S), (0, 0, 0, 0)), imask))
    d = ImageDraw.Draw(img)
    # motion streaks to the left of the shot
    for k, (dy, L, w) in enumerate(((-90, 130, 22), (0, 160, 30), (90, 130, 22))):
        x1 = sx - 150; x0 = x1 - L
        for j in range(L):
            t = j / L
            d.line([(x0 + j, sy + dy - w * t / 2), (x0 + j, sy + dy + w * t / 2)], fill=(150, 240, 255, int(230 * t)))
    for r, c in ((175, (120, 230, 255, 255)), (140, (190, 245, 255, 255)), (100, (255, 255, 255, 255))):
        d.ellipse([sx - r, sy - r, sx + r, sy + r], fill=c)
    d.ellipse([sx - 175, sy - 175, sx + 175, sy + 175], outline=(30, 140, 255, 255), width=10)
    # small sparkles
    for (x, y, r) in ((820, 300, 22), (850, 720, 16), (520, 300, 14)):
        d.polygon([(x, y - r * 2), (x + r * .5, y - r * .5), (x + r * 2, y), (x + r * .5, y + r * .5), (x, y + r * 2),
                   (x - r * .5, y + r * .5), (x - r * 2, y), (x - r * .5, y - r * .5)], fill=(255, 255, 255, 235))
    # bolt (screw head) bottom right
    hx, hy, hr = 790, 830, 62
    d.regular_polygon((hx, hy, hr), 6, rotation=0, fill=(200, 205, 215, 255), outline=(90, 95, 110, 255))
    d.ellipse([hx - 30, hy - 30, hx + 30, hy + 30], fill=(160, 165, 180, 255))
    d.rectangle([hx - 26, hy - 7, hx + 26, hy + 7], fill=(70, 75, 90, 255))
    return img

out = sys.argv[1]
big = draw()
for name, px in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
    os.makedirs(os.path.join(out, 'mipmap-' + name), exist_ok=True)
    big.resize((px, px), Image.LANCZOS).save(os.path.join(out, 'mipmap-' + name, 'ic_launcher.png'), optimize=True)
big.resize((512, 512), Image.LANCZOS).save(os.path.join(out, '..', 'megaman-icon-preview.png'))

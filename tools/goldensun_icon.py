#!/usr/bin/env python3
"""Golden Sun Companion launcher icon, drawn from shapes only (no character art, no logos): a gold-framed rounded square
on a navy field, a plain sun (a disc and sixteen rays) over a parchment horizon, and four round gems across the bottom in
the four elements' colours (amber, blue, red, violet). usage: python3 tools/goldensun_icon.py franchises/goldensun-icon
(writes mipmap-*/ic_launcher.png there, and a 512px preview one folder up: move or delete it, it is not part of the app)"""
import math, os, sys
from PIL import Image, ImageDraw, ImageFilter

S = 1024
def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * max(0, min(1, t))) for i in range(len(a)))

def gem(img, cx, cy, r, col):
    """A round cut gem: dark rim, the colour, a lighter upper facet and a small highlight."""
    d = ImageDraw.Draw(img)
    d.ellipse([cx - r - 10, cy - r - 10, cx + r + 10, cy + r + 10], fill=(40, 28, 10, 255))
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col + (255,))
    d.pieslice([cx - r, cy - r, cx + r, cy + r], 200, 340, fill=lerp(col, (255, 255, 255), .35) + (255,))
    d.polygon([(cx - r * .45, cy - r * .1), (cx + r * .45, cy - r * .1), (cx, cy + r * .7)], fill=lerp(col, (0, 0, 0), .25) + (255,))
    d.ellipse([cx - r * .55, cy - r * .62, cx - r * .2, cy - r * .3], fill=(255, 255, 255, 200))

def draw():
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    R = 210
    mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle([16, 16, S - 16, S - 16], R, fill=255)
    gold = Image.new('RGBA', (S, S)); gd = ImageDraw.Draw(gold)
    for y in range(S):
        t = y / S
        c = lerp((255, 228, 140), (176, 120, 36), t * 2) if t < .5 else lerp((176, 120, 36), (240, 196, 92), (t - .5) * 2)
        gd.line([(0, y), (S, y)], fill=c + (255,))
    img.paste(gold, (0, 0), mask)
    inner = [74, 74, S - 74, S - 74]
    imask = Image.new('L', (S, S), 0); ImageDraw.Draw(imask).rounded_rectangle(inner, R - 58, fill=255)
    field = Image.new('RGBA', (S, S)); fd = ImageDraw.Draw(field)
    for y in range(S):
        fd.line([(0, y), (S, y)], fill=lerp((34, 60, 98), (14, 26, 46), y / S) + (255,))
    # a parchment horizon (the field atlas) across the lower part
    fd.rectangle([0, 640, S, S], fill=(236, 216, 168, 255))
    for y in range(640, S, 2):
        fd.line([(0, y), (S, y)], fill=lerp((236, 216, 168), (206, 176, 118), (y - 640) / 380) + (255,))
    fd.line([(0, 640), (S, 640)], fill=(150, 108, 40, 255), width=10)
    img.paste(field, (0, 0), imask)

    # the sun: a soft glow, sixteen rays (long and short), a disc with a darker ring
    cx, cy = 512, 430
    glow = Image.new('RGBA', (S, S), (0, 0, 0, 0)); g = ImageDraw.Draw(glow)
    g.ellipse([cx - 300, cy - 300, cx + 300, cy + 300], fill=(255, 210, 110, 120))
    glow = glow.filter(ImageFilter.GaussianBlur(60))
    img = Image.alpha_composite(img, Image.composite(glow, Image.new('RGBA', (S, S), (0, 0, 0, 0)), imask))
    rays = Image.new('RGBA', (S, S), (0, 0, 0, 0)); rd = ImageDraw.Draw(rays)
    for k in range(16):
        a = k * math.pi / 8
        long_ = k % 2 == 0
        r1, r2, w = 150, (300 if long_ else 240), (.13 if long_ else .09)
        pts = [(cx + r1 * math.cos(a - w), cy + r1 * math.sin(a - w)), (cx + r2 * math.cos(a), cy + r2 * math.sin(a)),
               (cx + r1 * math.cos(a + w), cy + r1 * math.sin(a + w))]
        rd.polygon(pts, fill=(250, 196, 70, 255) if long_ else (232, 160, 50, 255), outline=(120, 70, 10, 255))
    img = Image.alpha_composite(img, Image.composite(rays, Image.new('RGBA', (S, S), (0, 0, 0, 0)), imask))
    d = ImageDraw.Draw(img)
    d.ellipse([cx - 168, cy - 168, cx + 168, cy + 168], fill=(140, 80, 12, 255))
    for r in range(156, 0, -3):
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=lerp((255, 244, 190), (236, 150, 40), r / 156) + (255,))
    # redraw the horizon line over the lower rays so the sun sits behind the atlas sheet
    lower = img.crop((0, 0, S, S)); ld = ImageDraw.Draw(lower)
    for y in range(640, S - 74, 2):
        ld.line([(80, y), (S - 80, y)], fill=lerp((236, 216, 168), (206, 176, 118), (y - 640) / 380) + (255,))
    ld.line([(80, 640), (S - 80, 640)], fill=(150, 108, 40, 255), width=10)
    img = Image.composite(lower, img, imask)

    # four element gems on the parchment
    for k, col in enumerate([(214, 150, 40), (50, 130, 220), (210, 60, 45), (150, 90, 210)]):
        gem(img, 512 + (k - 1.5) * 170, 800, 58, col)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle(inner, R - 58, outline=(255, 236, 170, 255), width=6)
    return img

out = sys.argv[1]
big = draw()
for name, px in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
    os.makedirs(os.path.join(out, 'mipmap-' + name), exist_ok=True)
    big.resize((px, px), Image.LANCZOS).save(os.path.join(out, 'mipmap-' + name, 'ic_launcher.png'), optimize=True)
big.resize((512, 512), Image.LANCZOS).save(os.path.join(out, '..', 'goldensun-icon-preview.png'))

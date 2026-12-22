#!/usr/bin/env python3
"""Zelda Companion launcher icon, drawn from shapes only (no character art, no logos): a gold-framed rounded square on a
deep green field, a plain sword standing upright, three hearts across the bottom (the last one half full) and a small
key. usage: python3 tools/zelda_icon.py franchises/zelda-icon  (writes mipmap-*/ic_launcher.png there, and a 512px
preview one folder up: move or delete it, it is not part of the app)"""
import os, sys
from PIL import Image, ImageDraw, ImageFilter

S = 1024
def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(len(a)))

def heart(d, cx, cy, r, fill, outline, half=False, back=None):
    """A heart from two circles and a triangle; half: only the left half filled (the rest in back)."""
    def shape(dr, col):
        dr.ellipse([cx - r * 2, cy - r, cx, cy + r], fill=col)
        dr.ellipse([cx, cy - r, cx + r * 2, cy + r], fill=col)
        dr.polygon([(cx - r * 1.93, cy + r * .35), (cx + r * 1.93, cy + r * .35), (cx, cy + r * 2.3)], fill=col)
    m = Image.new('L', (S, S), 0); shape(ImageDraw.Draw(m), 255)
    edge = m.filter(ImageFilter.MaxFilter(17))
    d._image.paste(Image.new('RGBA', (S, S), outline), (0, 0), edge)
    if half:
        d._image.paste(Image.new('RGBA', (S, S), back), (0, 0), m)
        hm = Image.new('L', (S, S), 0); ImageDraw.Draw(hm).rectangle([0, 0, cx, S], fill=255)
        from PIL import ImageChops
        m = ImageChops.multiply(m, hm)
    d._image.paste(Image.new('RGBA', (S, S), fill), (0, 0), m)

def draw():
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    R = 210
    mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle([16, 16, S - 16, S - 16], R, fill=255)
    gold = Image.new('RGBA', (S, S)); gd = ImageDraw.Draw(gold)
    for y in range(S):
        t = y / S
        c = lerp((255, 232, 140), (190, 128, 34), t * 2) if t < .5 else lerp((190, 128, 34), (250, 210, 100), (t - .5) * 2)
        gd.line([(0, y), (S, y)], fill=c + (255,))
    img.paste(gold, (0, 0), mask)
    inner = [74, 74, S - 74, S - 74]
    imask = Image.new('L', (S, S), 0); ImageDraw.Draw(imask).rounded_rectangle(inner, R - 58, fill=255)
    field = Image.new('RGBA', (S, S)); fd = ImageDraw.Draw(field)
    cx, cy = S * .5, S * .38
    for r in range(int(S * .8), 0, -4):
        t = r / (S * .8)
        fd.ellipse([cx - r, cy - r, cx + r, cy + r], fill=lerp((70, 170, 90), (8, 40, 22), t) + (255,))
    img.paste(field, (0, 0), imask)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle(inner, R - 58, outline=(255, 240, 170, 255), width=6)

    # sword: soft glow, blade, guard, grip, pommel
    glow = Image.new('RGBA', (S, S), (0, 0, 0, 0)); g = ImageDraw.Draw(glow)
    g.ellipse([300, 120, 724, 700], fill=(200, 255, 220, 90))
    glow = glow.filter(ImageFilter.GaussianBlur(70))
    img = Image.alpha_composite(img, Image.composite(glow, Image.new('RGBA', (S, S), (0, 0, 0, 0)), imask))
    d = ImageDraw.Draw(img)
    x = 512
    d.polygon([(x, 130), (x + 46, 200), (x + 46, 560), (x - 46, 560), (x - 46, 200)], fill=(225, 235, 245, 255), outline=(70, 80, 100, 255))
    d.polygon([(x, 130), (x + 46, 200), (x + 46, 560), (x, 560)], fill=(185, 200, 220, 255))
    d.line([(x, 150), (x, 545)], fill=(120, 135, 160, 255), width=6)
    d.rounded_rectangle([x - 150, 560, x + 150, 610], 22, fill=(70, 90, 200, 255), outline=(30, 40, 100, 255), width=8)
    d.rounded_rectangle([x - 26, 610, x + 26, 700], 10, fill=(110, 70, 40, 255), outline=(50, 30, 15, 255), width=6)
    d.ellipse([x - 40, 690, x + 40, 760], fill=(250, 210, 90, 255), outline=(140, 90, 20, 255), width=7)

    # three hearts, the last half full
    red, dark, rim = (232, 40, 56, 255), (70, 20, 28, 255), (255, 245, 235, 255)
    for k, hx in enumerate((300, 512, 724)):
        heart(d, hx, 812, 48, red, rim, half=(k == 2), back=dark)
    # small key, top right
    kx, ky = 790, 250
    d.ellipse([kx - 46, ky - 46, kx + 46, ky + 46], outline=(250, 210, 90, 255), width=22)
    d.rectangle([kx - 11, ky + 40, kx + 11, ky + 190], fill=(250, 210, 90, 255))
    d.rectangle([kx + 11, ky + 140, kx + 50, ky + 160], fill=(250, 210, 90, 255))
    d.rectangle([kx + 11, ky + 175, kx + 40, ky + 190], fill=(250, 210, 90, 255))
    return img

out = sys.argv[1]
big = draw()
for name, px in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
    os.makedirs(os.path.join(out, 'mipmap-' + name), exist_ok=True)
    big.resize((px, px), Image.LANCZOS).save(os.path.join(out, 'mipmap-' + name, 'ic_launcher.png'), optimize=True)
big.resize((512, 512), Image.LANCZOS).save(os.path.join(out, '..', 'zelda-icon-preview.png'))

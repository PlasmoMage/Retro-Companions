#!/usr/bin/env python3
"""Kirby Companion launcher icon, drawn from shapes only (no character art, no logos): a pink-framed rounded square on a
pale sky with round clouds, a yellow five-pointed star with a rainbow trail flying up to the right, and a row of three
hearts (two full, one empty) across the bottom. usage: python3 tools/kirby_icon.py franchises/kirby-icon  (writes
mipmap-*/ic_launcher.png there, and a 512px preview one folder up: move or delete it, it is not part of the app)"""
import math, os, sys
from PIL import Image, ImageDraw, ImageFilter

S = 1024
def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(len(a)))
def star(cx, cy, r1, r2, rot):
    return [(cx + (r1 if k % 2 == 0 else r2) * math.cos(rot + k * math.pi / 5),
             cy + (r1 if k % 2 == 0 else r2) * math.sin(rot + k * math.pi / 5)) for k in range(10)]
def heart(d, cx, cy, s, fill, outline):
    pts = []
    for k in range(200):
        t = 2 * math.pi * k / 200
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((cx + x * s, cy - y * s))
    d.polygon(pts, fill=fill, outline=outline, width=12)

def draw():
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    R = 210
    mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle([16, 16, S - 16, S - 16], R, fill=255)
    frame = Image.new('RGBA', (S, S)); fd = ImageDraw.Draw(frame)
    for y in range(S): fd.line([(0, y), (S, y)], fill=lerp((255, 150, 200), (215, 70, 140), y / S) + (255,))
    img.paste(frame, (0, 0), mask)
    inner = [74, 74, S - 74, S - 74]
    imask = Image.new('L', (S, S), 0); ImageDraw.Draw(imask).rounded_rectangle(inner, R - 58, fill=255)
    sky = Image.new('RGBA', (S, S)); gd = ImageDraw.Draw(sky)
    for y in range(S): gd.line([(0, y), (S, y)], fill=lerp((120, 200, 255), (215, 240, 255), y / S) + (255,))
    for cx, cy, r in ((200, 760, 120), (330, 720, 150), (480, 770, 110), (640, 790, 100), (800, 760, 130), (930, 800, 100), (760, 300, 90), (860, 270, 110), (950, 320, 80)):
        gd.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255, 255))
    gd.rectangle([60, 790, S - 60, 1000], fill=(255, 255, 255, 255))
    img.paste(sky, (0, 0), imask)

    # rainbow trail behind the star, then the star
    t = Image.new('RGBA', (S, S), (0, 0, 0, 0)); td = ImageDraw.Draw(t)
    for k, c in enumerate(((255, 90, 90), (255, 190, 60), (120, 210, 90), (90, 150, 255))):
        o = (k - 1.5) * 34
        td.line([(140 + o, 690 + o), (560 + o, 410 + o)], fill=c + (230,), width=34)
    t = t.filter(ImageFilter.GaussianBlur(3))
    img = Image.alpha_composite(img, Image.composite(t, Image.new('RGBA', (S, S), (0, 0, 0, 0)), imask))
    d = ImageDraw.Draw(img)
    d.polygon(star(640, 340, 230, 100, -math.pi / 2 + 0.25), fill=(255, 215, 50, 255), outline=(200, 120, 20, 255), width=14)
    d.polygon(star(625, 325, 120, 52, -math.pi / 2 + 0.25), fill=(255, 245, 170, 255))

    # hearts: two full, one empty
    for k, x in enumerate((300, 512, 724)):
        heart(d, x, 860, 4.2, (240, 60, 110, 255) if k < 2 else (255, 255, 255, 255), (150, 20, 60, 255))
    d.rounded_rectangle(inner, R - 58, outline=(255, 230, 245, 255), width=6)
    return img

out = sys.argv[1]
big = draw()
for name, px in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
    os.makedirs(os.path.join(out, 'mipmap-' + name), exist_ok=True)
    big.resize((px, px), Image.LANCZOS).save(os.path.join(out, 'mipmap-' + name, 'ic_launcher.png'), optimize=True)
big.resize((512, 512), Image.LANCZOS).save(os.path.join(out, '..', 'kirby-icon-preview.png'))

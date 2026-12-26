#!/usr/bin/env python3
"""Metroid Companion launcher icon, drawn from shapes only (no character art, no logos): an orange-framed rounded square
on a dark space field with stars and a planet's rim, a missile flying up to the right, and a row of energy tanks (two
full, one empty) across the bottom. usage: python3 tools/metroid_icon.py franchises/metroid-icon  (writes
mipmap-*/ic_launcher.png there, and a 512px preview one folder up: move or delete it, it is not part of the app)"""
import os, sys, random
from PIL import Image, ImageDraw, ImageFilter

S = 1024
def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(len(a)))

def draw():
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    R = 210
    mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle([16, 16, S - 16, S - 16], R, fill=255)
    frame = Image.new('RGBA', (S, S)); fd = ImageDraw.Draw(frame)
    for y in range(S):
        t = y / S
        fd.line([(0, y), (S, y)], fill=lerp((255, 170, 70), (170, 60, 20), t) + (255,))
    img.paste(frame, (0, 0), mask)
    inner = [74, 74, S - 74, S - 74]
    imask = Image.new('L', (S, S), 0); ImageDraw.Draw(imask).rounded_rectangle(inner, R - 58, fill=255)
    field = Image.new('RGBA', (S, S)); gd = ImageDraw.Draw(field)
    for y in range(S):
        gd.line([(0, y), (S, y)], fill=lerp((40, 14, 70), (6, 4, 18), y / S) + (255,))
    rnd = random.Random(7)
    for _ in range(70):
        x, y, r = rnd.randint(90, S - 90), rnd.randint(90, 620), rnd.choice((3, 4, 5, 7))
        gd.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, rnd.randint(120, 255)))
    # a planet's rim, lower left
    gd.ellipse([-420, 520, 520, 1460], fill=(120, 40, 40, 255))
    gd.ellipse([-400, 545, 500, 1440], fill=(70, 22, 30, 255))
    img.paste(field, (0, 0), imask)

    # missile: body, nose, fins, flame, flying up to the right
    m = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(m)
    cx = 512
    flame = Image.new('RGBA', (S, S), (0, 0, 0, 0)); fl = ImageDraw.Draw(flame)
    fl.polygon([(cx - 60, 690), (cx + 60, 690), (cx, 900)], fill=(255, 210, 80, 230))
    fl.polygon([(cx - 32, 690), (cx + 32, 690), (cx, 820)], fill=(255, 255, 220, 255))
    flame = flame.filter(ImageFilter.GaussianBlur(10))
    m = Image.alpha_composite(m, flame); d = ImageDraw.Draw(m)
    d.polygon([(cx - 150, 600), (cx - 70, 470), (cx - 70, 690), (cx - 150, 720)], fill=(200, 40, 50, 255), outline=(90, 10, 20, 255))
    d.polygon([(cx + 150, 600), (cx + 70, 470), (cx + 70, 690), (cx + 150, 720)], fill=(200, 40, 50, 255), outline=(90, 10, 20, 255))
    d.rounded_rectangle([cx - 75, 300, cx + 75, 700], 30, fill=(225, 230, 240, 255), outline=(60, 70, 90, 255), width=8)
    d.rectangle([cx + 5, 308, cx + 67, 692], fill=(185, 195, 215, 255))
    d.polygon([(cx - 75, 320), (cx, 150), (cx + 75, 320)], fill=(230, 70, 60, 255), outline=(90, 10, 20, 255))
    d.rectangle([cx - 75, 600, cx + 75, 640], fill=(60, 200, 120, 255))
    m = m.rotate(-35, resample=Image.BICUBIC, center=(512, 520))
    img = Image.alpha_composite(img, Image.composite(m, Image.new('RGBA', (S, S), (0, 0, 0, 0)), imask))

    # energy tanks: two full, one empty
    d = ImageDraw.Draw(img)
    for k, x in enumerate((300, 452, 604)):
        d.rounded_rectangle([x, 770, x + 120, 890], 14, outline=(255, 250, 240, 255), width=14,
                            fill=(255, 120, 200, 255) if k < 2 else (40, 14, 50, 255))
    d.rounded_rectangle(inner, R - 58, outline=(255, 225, 170, 255), width=6)
    return img

out = sys.argv[1]
big = draw()
for name, px in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
    os.makedirs(os.path.join(out, 'mipmap-' + name), exist_ok=True)
    big.resize((px, px), Image.LANCZOS).save(os.path.join(out, 'mipmap-' + name, 'ic_launcher.png'), optimize=True)
big.resize((512, 512), Image.LANCZOS).save(os.path.join(out, '..', 'metroid-icon-preview.png'))

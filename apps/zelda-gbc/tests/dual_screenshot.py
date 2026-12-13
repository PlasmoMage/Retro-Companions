#!/usr/bin/env python3
"""Mock-up of the app on a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo).

usage: python3 tests/dual_screenshot.py <game frame .ppm/.png (160x144)> <page .png (1240x1080)> <out.png> [scale]

The top screen is drawn the way GameView draws it: the frame at the largest whole-number scale that fits, centred, with
the "ambient" fill around it (the frame blurred to 30x20, stretched to cover, then dimmed by 0x99 black). The bottom
screen is the companion page rendered by tests/page_preview.js with PREVIEW_SCALE=2 at 620x540."""
import sys
from PIL import Image, ImageDraw, ImageFilter

frame_path, page_path, out_path = sys.argv[1:4]
scale = float(sys.argv[4]) if len(sys.argv) > 4 else 0.5
TOP, BOT = (1920, 1080), (1240, 1080)

frame = Image.open(frame_path).convert('RGB')
top = Image.new('RGB', TOP)
# ambient: halve to 120x80, 60x40, 30x20 (box averages), stretch to cover, dim
b = frame.resize((120, 80), Image.BOX).resize((60, 40), Image.BOX).resize((30, 20), Image.BOX)
s = max(TOP[0] / 30, TOP[1] / 20); w, h = int(30 * s), int(20 * s)
amb = b.resize((w, h), Image.BILINEAR).crop(((w - TOP[0]) // 2, (h - TOP[1]) // 2, (w + TOP[0]) // 2, (h + TOP[1]) // 2))
top.paste(Image.blend(amb, Image.new('RGB', TOP), 0x99 / 255), (0, 0))
k = min(TOP[0] // frame.width, TOP[1] // frame.height)
g = frame.resize((frame.width * k, frame.height * k), Image.NEAREST)
top.paste(g, ((TOP[0] - g.width) // 2, (TOP[1] - g.height) // 2))

page = Image.open(page_path).convert('RGB').resize(BOT, Image.LANCZOS)

# body: two rounded slabs joined by a hinge
pad, gap = 90, 70
W = TOP[0] + 2 * pad
H1, H2 = TOP[1] + 2 * pad, BOT[1] + 2 * pad + 60
out = Image.new('RGBA', (W + 80, H1 + gap + H2 + 80), (0, 0, 0, 0))
d = ImageDraw.Draw(out)
ox, oy = 40, 40
for (x0, y0, x1, y1) in [(ox, oy, ox + W, oy + H1), (ox, oy + H1 + gap, ox + W, oy + H1 + gap + H2)]:
    d.rounded_rectangle([x0 + 6, y0 + 10, x1 + 6, y1 + 10], 70, fill=(0, 0, 0, 90))
    d.rounded_rectangle([x0, y0, x1, y1], 70, fill=(28, 29, 33, 255), outline=(58, 60, 66, 255), width=4)
d.rounded_rectangle([ox + W // 2 - 500, oy + H1 - 4, ox + W // 2 + 500, oy + H1 + gap + 4], 18, fill=(20, 21, 24, 255))
out.paste(top, (ox + pad, oy + pad))
bx, by = ox + (W - BOT[0]) // 2, oy + H1 + gap + pad
out.paste(page, (bx, by))
# small controls either side of the bottom screen, just so it reads as a handheld
for cx in (ox + (bx - ox) // 2, ox + W - (bx - ox) // 2):
    cy = by + BOT[1] // 2
    d.ellipse([cx - 150, cy - 150, cx + 150, cy + 150], fill=(22, 23, 26, 255), outline=(52, 54, 60, 255), width=3)
    for dx, dy in [(0, -80), (0, 80), (-80, 0), (80, 0)]:
        d.ellipse([cx + dx - 42, cy + dy - 42, cx + dx + 42, cy + dy + 42], fill=(48, 50, 56, 255))
if scale != 1:
    out = out.resize((int(out.width * scale), int(out.height * scale)), Image.LANCZOS)
out.save(out_path, optimize=True)
print(out_path, out.size)

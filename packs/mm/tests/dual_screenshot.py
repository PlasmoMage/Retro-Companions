#!/usr/bin/env python3
"""Mock-up of the app on a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo).

usage: python3 packs/mm/tests/dual_screenshot.py <game frame .ppm/.png (256x224)> <page .png (1240x1080)> <out.png> [scale] [aspect]

Copied from packs/mmbn/tests/dual_screenshot.py (itself from TLOZ-GBC's) and set for the NES. As this app's GameView
(src/.../GameView.java onDraw) does, the frame is fitted to the screen at the core's display aspect, not its pixel
shape: FCEUmm's 4:3 for 240 lines, with 8 lines cut off the top and bottom (native/l2core.c), so 256x224 shows at
4/3 * 240/224 = 1.429 (Native.aspect; tests/native_test prints it), 1543x1080 on a 1920x1080 screen. It is centred,
drawn without filtering, with the "ambient" fill around it (on by default: the frame blurred by halving to 120x80, 60x40,
30x20, stretched to cover, then dimmed by 0x99 black). The bottom screen is the companion page rendered by
packs/mm/tests/page_preview.js with PREVIEW_SCALE=2 at 620x540."""
import sys
from PIL import Image, ImageDraw, ImageFilter

frame_path, page_path, out_path = sys.argv[1:4]
scale = float(sys.argv[4]) if len(sys.argv) > 4 else 0.5
aspect = float(sys.argv[5]) if len(sys.argv) > 5 else 4 / 3 * 240 / 224
TOP, BOT = (1920, 1080), (1240, 1080)

frame = Image.open(frame_path).convert('RGB')
top = Image.new('RGB', TOP)
# ambient: halve to 120x80, 60x40, 30x20 (box averages), stretch to cover, dim
b = frame.resize((120, 80), Image.BOX).resize((60, 40), Image.BOX).resize((30, 20), Image.BOX)
s = max(TOP[0] / 30, TOP[1] / 20); w, h = int(30 * s), int(20 * s)
amb = b.resize((w, h), Image.BILINEAR).crop(((w - TOP[0]) // 2, (h - TOP[1]) // 2, (w + TOP[0]) // 2, (h + TOP[1]) // 2))
top.paste(Image.blend(amb, Image.new('RGB', TOP), 0x99 / 255), (0, 0))
ar = aspect                                                   # GameView: gh = min(H, W / ar), gw = gh * ar, rounded
gh = min(TOP[1], TOP[0] / ar); gw = gh * ar
x0, y0, x1, y1 = round((TOP[0] - gw) / 2), round((TOP[1] - gh) / 2), round((TOP[0] + gw) / 2), round((TOP[1] + gh) / 2)
g = frame.resize((x1 - x0, y1 - y0), Image.NEAREST)
top.paste(g, (x0, y0))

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

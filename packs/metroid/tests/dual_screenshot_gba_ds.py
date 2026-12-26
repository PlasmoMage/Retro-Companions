#!/usr/bin/env python3
"""Mock-up of the app on a two-screen handheld (top 1920x1080, bottom 1240x1080, as on a Retroid Pocket Duo).

usage: python3 packs/metroid/tests/dual_screenshot_gba_ds.py <game frame .ppm/.png> <page .png> <out.png> [scale]

Copied from packs/mmzx/tests/dual_screenshot.py, itself from packs/castlevania/tests/dual_screenshot.py (after packs/mmbn's and TLOZ-GBC's), drawn as this app's GameView and LinkActivity draw:
- GBA frame (240x160): the frame on the top screen, fitted at its aspect ratio (1620x1080), centred, unfiltered, with the
  "ambient" fill around it (on by default: the frame blurred by halving to 120x80, 60x40, 30x20, stretched to cover, then
  dimmed by 0x99 black). The bottom screen is the companion page (page_preview.js, PREVIEW_SCALE=2, 620x540 CSS px).
- DS frame (256x384, both DS screens): on two displays a DS game keeps both of them (LinkActivity.updatePresentation).
  The top screen shows the DS upper screen (GameView DS_TOP: 4:3, 1440x1080, centred, with the ambient fill, which
  blurs the whole two-screen frame), the bottom screen the DS lower screen (DS_BOTTOM in the second view, which has no
  ambient fill: 1240x930 on black). The page is then the drawer over the top screen, shown open: 42% of the width
  (806 px; layoutDrawer), with the 50% black scrim over the game beside it. The page is rendered at 403x540 CSS px, 2x."""
import sys
from PIL import Image, ImageDraw, ImageFilter

frame_path, page_path, out_path = sys.argv[1:4]
scale = float(sys.argv[4]) if len(sys.argv) > 4 else 0.5
TOP, BOT = (1920, 1080), (1240, 1080)

frame = Image.open(frame_path).convert('RGB')
page = Image.open(page_path).convert('RGB')
ds = frame.size == (256, 384)


def ambient(src, size):
    """GameView.drawAmbient: halve the whole frame to 120x80, 60x40, 30x20 (box averages), stretch to cover, dim."""
    b = src.resize((120, 80), Image.BOX).resize((60, 40), Image.BOX).resize((30, 20), Image.BOX)
    s = max(size[0] / 30, size[1] / 20); w, h = int(30 * s), int(20 * s)
    amb = b.resize((w, h), Image.BILINEAR).crop(((w - size[0]) // 2, (h - size[1]) // 2, (w + size[0]) // 2, (h + size[1]) // 2))
    return Image.blend(amb, Image.new('RGB', size), 0x99 / 255)


def fit(canvas, pic, ar):
    """GameView.onDraw: gh = min(H, W / ar), gw = gh * ar, centred and rounded, nearest-neighbour."""
    W, H = canvas.size
    gh = min(H, W / ar); gw = gh * ar
    x0, y0, x1, y1 = round((W - gw) / 2), round((H - gh) / 2), round((W + gw) / 2), round((H + gh) / 2)
    canvas.paste(pic.resize((x1 - x0, y1 - y0), Image.NEAREST), (x0, y0))


if not ds:
    top = ambient(frame, TOP)
    fit(top, frame, frame.width / frame.height)
    bottom = page.resize(BOT, Image.LANCZOS)
else:
    top = ambient(frame, TOP)                                   # DS_TOP: the ambient fill blurs the whole 256x384 frame
    fit(top, frame.crop((0, 0, 256, 192)), 256 / 192)
    top = Image.blend(top, Image.new('RGB', TOP), 0.5)          # the drawer's scrim, fully open: black at 0.5
    dw = round(TOP[0] * 0.42)                                   # layoutDrawer: max(300 dp, 42% of the width)
    top.paste(page.resize((dw, TOP[1]), Image.LANCZOS), (0, 0))
    bottom = Image.new('RGB', BOT)                              # DS_BOTTOM in the second view: no ambient fill
    fit(bottom, frame.crop((0, 192, 256, 384)), 256 / 192)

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
out.paste(bottom, (bx, by))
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

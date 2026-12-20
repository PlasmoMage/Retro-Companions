"""buttons.py OUTDIR: draws the four PSP face-button symbols (cross, circle, square, triangle) as 26x26 PNGs for the
PSP system-dialog atlas (see README.md). Plain shapes drawn here, nothing copied. GPL-3.0-or-later."""
import sys
from PIL import Image, ImageDraw
out, S, N, w = sys.argv[1], 4, 26, 9
def mk(name, draw):
    im = Image.new('RGBA', (N * S, N * S), (0, 0, 0, 0)); draw(ImageDraw.Draw(im), N * S)
    im.resize((N, N), Image.LANCZOS).save('%s/%s.png' % (out, name))
mk('cross', lambda d, n: (d.line((n * .2, n * .2, n * .8, n * .8), fill=(120, 160, 255, 255), width=w),
                          d.line((n * .8, n * .2, n * .2, n * .8), fill=(120, 160, 255, 255), width=w)))
mk('circle', lambda d, n: d.ellipse((n * .18, n * .18, n * .82, n * .82), outline=(255, 110, 110, 255), width=w))
mk('square', lambda d, n: d.rectangle((n * .2, n * .2, n * .8, n * .8), outline=(240, 130, 220, 255), width=w))
mk('triangle', lambda d, n: d.polygon([(n * .5, n * .15), (n * .85, n * .8), (n * .15, n * .8)], outline=(90, 220, 170, 255), width=w))

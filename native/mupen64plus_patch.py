"""mupen64plus_patch.py DIR: builds Mupen64Plus-Next without its OpenGL renderer.

GLideN64 is GPL-2.0 only and angrylion's renderer is under the MAME licence, so neither can go into a
GPL-3.0-or-later app. What stays: the mupen64plus core and its HLE RSP (GPL-2.0-or-later), and paraLLEl-RDP
(MIT), the Vulkan renderer. The GLideN64 sources come out of Makefile.common (only GLideN64's osal file stays: it is
the core's own, GPL-2.0-or-later), and native/n64_nogl.c stands in for the few GLideN64 calls libretro.c makes."""
import re, sys
d = sys.argv[1]
p = d + '/Makefile.common'
s = open(p).read()
out = []
for line in s.split('\n'):
    t = line.strip()
    src = re.search(r'\.(cpp|c)\b', t) and not t.startswith('-I')
    if src and (('$(VIDEODIR_GLIDEN64)/src/' in t and 'osal_files' not in t) or 'custom/GLideN64/' in t or 'glsm/glsm.c' in t):
        if t.endswith('\\'):
            continue
        out.append('')        # the last item of a list: keep the list's end
        continue
    out.append(line)
s = '\n'.join(out)
# the stand-ins, compiled with the rest
s = s.replace('SOURCES_C += $(LIBRETRO_DIR)/libretro.c \\', 'SOURCES_C += $(LIBRETRO_DIR)/libretro.c $(N64_NOGL) \\', 1)
open(p, 'w').write(s)

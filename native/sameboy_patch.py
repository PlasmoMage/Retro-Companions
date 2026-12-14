#!/usr/bin/env python3
"""sameboy_patch.py SAMEBOY_DIR: turns on Game Genie and GameShark codes in SameBoy's libretro port (tools/setup_toolchain.sh
runs it once on the checkout). MIT, as SameBoy.
  SameBoy has its own cheat engine (Core/cheats.c: GB_import_cheat reads a GameShark code 01VVLLHH and a Game Genie code
  ABC-DEF or ABC-DEF-GHI), but its libretro port builds without it (-DGB_DISABLE_CHEATS) and leaves retro_cheat_reset and
  retro_cheat_set empty. tools/build_native.sh builds without that define and with cheats.c; this fills
  in the two calls: each code the frontend sets goes to GB_import_cheat on the (single) Game Boy.
  retro_set_memory_maps: the cartridge RAM's map entry is always 0x2000 bytes long, but a cartridge with 2 KB (or the
  MBC2's 512 bytes) has only that much; a frontend reading the whole entry read past it. The entry now has the RAM's size."""
import sys, os
p = os.path.join(sys.argv[1], 'libretro/libretro.c')
s = open(p).read()
old = '''void retro_cheat_reset(void)
{}

void retro_cheat_set(unsigned index, bool enabled, const char *code)
{
    (void)index;
    (void)enabled;
    (void)code;
}'''
new = '''void retro_cheat_reset(void)
{
    GB_remove_all_cheats(&gameboy[0]);
}

void retro_cheat_set(unsigned index, bool enabled, const char *code)
{
    (void)index;
    if (!code || !*code) return;
    GB_import_cheat(&gameboy[0], code, "", enabled);
    GB_set_cheats_enabled(&gameboy[0], true);
}'''
if new not in s:
    assert old in s, 'libretro.c changed upstream'
    s = s.replace(old, new)
old = '''    descs[4].len     = 0x2000;'''
new = '''    descs[4].len     = size < 0x2000 ? size : 0x2000; /* a 2 KB cartridge RAM is smaller than the window */'''
if new not in s:
    assert old in s, 'libretro.c memory maps changed upstream'
    s = s.replace(old, new)
open(p, 'w').write(s)

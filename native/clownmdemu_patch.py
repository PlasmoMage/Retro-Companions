"""clownmdemu_patch.py DIR: one fix to clownmdemu-libretro, applied to a copy of its checkout.

The core keeps the Genesis palette (CRAM) in its state, but turns each colour into the frontend's pixel format only
when the game writes it. After a save state is loaded, those converted colours are still the ones from before the
load (black right after starting the app), until the game writes its palette again: some games run for minutes on a
black screen. The patch sends every CRAM colour to the frontend again right after a load, as a write would."""
import sys
p = sys.argv[1] + '/source/libretro-interface.c'
s = open(p).read()
old = """	ClownMDEmu_LoadState(&clownmdemu, &serialised_state->clownmdemu);
	CDReader_LoadState(&cd_reader, &serialised_state->cd_reader);
"""
new = """	ClownMDEmu_LoadState(&clownmdemu, &serialised_state->clownmdemu);
	CDReader_LoadState(&cd_reader, &serialised_state->cd_reader);
	{
		/* the colours as VDP.c's CRAM write makes them: normal, shadow and highlight */
		cc_u16f i;
		for (i = 0; i < CC_COUNT_OF(clownmdemu.vdp.state.cram); ++i)
		{
			const cc_u16f colour = clownmdemu.vdp.state.cram[i] & 0xEEE;
			clownmdemu_callbacks.colour_updated(clownmdemu_callbacks.user_data, (0 << 6) + i, colour | ((colour & 0x888) >> 3));
			clownmdemu_callbacks.colour_updated(clownmdemu_callbacks.user_data, (1 << 6) + i, colour >> 1);
			clownmdemu_callbacks.colour_updated(clownmdemu_callbacks.user_data, (2 << 6) + i, 0x888 + (colour >> 1));
		}
	}
"""
assert s.count(old) == 1, 'clownmdemu_patch: retro_unserialize changed upstream'
open(p, 'w').write(s.replace(old, new))

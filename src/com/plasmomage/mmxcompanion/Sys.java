package com.plasmomage.mmxcompanion;

/**
 * What the app side needs to know per system; the emulator side's half is the SYSTEMS table in native/l2core.c.
 */
final class Sys {
    /** As l2_use_system knows it, and the core's library: libcore_<name>.so. */
    final String name;
    /** The extension of the kept ROM file (f4.nes). Existing SNES installs keep their .sfc names. */
    final String ext;
    /** Shown in the settings ("MATCH SNES POSITIONS"). */
    final String label;
    /** Size of the address space Native.read sees, so of the app's RAM snapshot (see l2core.h). */
    final int space;
    /** The biggest ROM file the import takes. */
    final int maxRom;
    /** The most frames per refresh while fast-forwarding. */
    final int maxFast;

    private Sys(String name, String ext, String label, int space, int maxRom, int maxFast) {
        this.name = name; this.ext = ext; this.label = label; this.space = space; this.maxRom = maxRom; this.maxFast = maxFast;
    }

    static final Sys SNES = new Sys("snes", ".sfc", "SNES", 0x60000, (8 << 20) + 512, 8);   // + a copier header
    static final Sys NES = new Sys("nes", ".nes", "NES", 0x10000, (4 << 20) + 16, 8);       // + the iNES header
    static final Sys GBA = new Sys("gba", ".gba", "GBA", 0x60800, 32 << 20, 8);
    /** Both screens come as one 256x384 picture, top above bottom; the app splits it (GameView). Fast-forward is capped
     *  lower: a DS frame costs far more. */
    static final Sys NDS = new Sys("nds", ".nds", "DS", 0x400000, 512 << 20, 3);
    /** Sega Genesis / Mega Drive. Native.read sees the 68000's work RAM (FF0000-FFFFFF) in the 68000's own byte order. */
    static final Sys MD = new Sys("md", ".md", "Genesis", 0x10000, 10 << 20, 8);
    /** PlayStation. Native.read sees the 2 MB of main RAM (80000000-801FFFFF). A disc is a .chd, .pbp, or a .cue with its
     *  .bin tracks (up to 1 GB in all); it keeps its own extension when copied, so ext is only a default. */
    static final Sys PSX = new Sys("psx", ".chd", "PS1", 0x200000, 1 << 30, 3);
    /** Game Boy and Game Boy Color (one core, SameBoy, which picks the model from the cartridge header). Native.read sees
     *  the CPU's 0000-FFFF (its RAM, where the CPU sees it) and the Color's work RAM banks 2-7 at 10000-15FFF. */
    static final Sys GB = new Sys("gb", ".gb", "GB", 0x16000, 8 << 20, 8);
    /** Nintendo 64 (Mupen64Plus-Next with paraLLEl-RDP, drawn with Vulkan: native/l2vk.c). Native.read sees the 8 MB of
     *  RDRAM (80000000-807FFFFF) in the N64's own byte order. A ROM may come byte-swapped (.v64) or little-endian (.n64):
     *  the core reads all three, and the app reads its header in the right order (Rom.n64Header). */
    static final Sys N64 = new Sys("n64", ".z64", "N64", 0x800000, 64 << 20, 2);
    /** PlayStation Portable (PPSSPP, drawn with Vulkan). Native.read sees 32 MB from 08000000 (the kernel's 8 MB, then the
     *  games' RAM from 08800000), as RetroAchievements lays it out. A UMD image is a .iso or a compressed .cso (up to 2 GB);
     *  it keeps its own extension when copied. Packs match it by the game ID in its PARAM.SFO (Rom.pspSerial). */
    static final Sys PSP = new Sys("psp", ".iso", "PSP", 0x2000000, Integer.MAX_VALUE, 2);
    /** GameCube (Dolphin, drawn with Vulkan). Native.read sees the 24 MB of main RAM (80000000-817FFFFF) in the GameCube's
     *  own byte order (big-endian). A disc is a plain .iso / .gcm, or Dolphin's compressed .rvz, .gcz or .ciso; it keeps its
     *  own extension when copied. Packs match it by the game ID in its disc header ("GM8E01") and its revision (Rom.gcDisc).
     *  The controller: A B X Y, Start, the control stick (left stick), the C stick (right stick), L and R (L2 / R2), Z (R). */
    static final Sys GC = new Sys("gc", ".iso", "GameCube", 0x1800000, Integer.MAX_VALUE, 2);
    /** Wii (the same Dolphin core). Native.read sees MEM1's 24 MB (80000000-817FFFFF) at 0, then MEM2's 64 MB (90000000-
     *  93FFFFFF) from 1800000, big-endian. A disc is a .wbfs, a plain .iso, or Dolphin's .rvz / .wia (Rom.gcDisc tells a Wii
     *  disc from a GameCube one by its header). The controller is a Wii Remote, with a Nunchuk unless the game's pack says
     *  "wiimote": "sideways" or "upright" (Native.setWiimote): A, B, the d-pad, Start (1), Select (2), L (-), R (+), R3 (Home),
     *  the right stick the pointer, the left stick the Nunchuk's stick, X and Y its C and Z, R2 / L2 shake the remote / Nunchuk.
     *  Held sideways: A is 2, B is 1, X is A, Y is B. */
    static final Sys WII = new Sys("wii", ".iso", "Wii", 0x5800000, Integer.MAX_VALUE, 2);
    static final Sys[] ALL = { SNES, NES, GBA, NDS, MD, PSX, GB, N64, PSP, GC, WII };
    static final int MAX_ROM = 512 << 20;
    boolean dual() { return this == NDS; }
    /** The game reads analog sticks (Native.setAnalog): the left stick goes to the game, only the hat is the d-pad. */
    boolean sticks() { return this == N64 || this == PSP || this == GC || this == WII; }
    /** The game has L2 / R2 (the N64's Z and R; the GameCube's L and R). */
    boolean triggers() { return this == PSX || this == N64 || this == GC || this == WII; }
    /** The core draws with Vulkan (Native.load fails with -4 on a device without it). */
    boolean vulkan() { return this == N64 || this == PSP || this == GC || this == WII; }
    /** A disc image: copied with its own extension. */
    boolean disc() { return this == PSX || this == PSP || this == GC || this == WII; }
    /** Dolphin plays it (libcore_gc.so). */
    boolean dolphin() { return this == GC || this == WII; }

    /** The system called name; SNES when it is missing or unknown (older packs say nothing). */
    static Sys of(String name) {
        for (Sys s : ALL) if (s.name.equals(name)) return s;
        return SNES;
    }
}

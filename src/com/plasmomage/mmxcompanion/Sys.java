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

    static final Sys SNES = new Sys("snes", ".sfc", "SNES", 0x20000, (8 << 20) + 512, 8);   // + a copier header
    static final Sys NES = new Sys("nes", ".nes", "NES", 0x10000, (4 << 20) + 16, 8);       // + the iNES header
    static final Sys GBA = new Sys("gba", ".gba", "GBA", 0x48000, 32 << 20, 8);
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
    static final Sys[] ALL = { SNES, NES, GBA, NDS, MD, PSX, GB };
    static final int MAX_ROM = 512 << 20;
    boolean dual() { return this == NDS; }

    /** The system called name; SNES when it is missing or unknown (older packs say nothing). */
    static Sys of(String name) {
        for (Sys s : ALL) if (s.name.equals(name)) return s;
        return SNES;
    }
}

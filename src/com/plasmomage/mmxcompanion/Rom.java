package com.plasmomage.mmxcompanion;

/** Tells Mega Man X, X2 and X3 (SNES, USA) apart by the cartridge header, so one app can play all three. */
final class Rom {
    private Rom() { }

    /** The LoROM header sits at 0x7FC0: a 21-character title, then map mode, type, sizes, region (0x7FD9) and version (0x7FDB). */
    static final int HEADER = 0x7FC0;

    /** 1, 2 or 3 for Mega Man X, X2 or X3 (USA, any revision); 0 for anything else. d[off ..] is the ROM without a copier header. */
    static int identify(byte[] d, int off, int len) {
        if (len < HEADER + 0x20) return 0;
        StringBuilder t = new StringBuilder();
        for (int i = 0; i < 21; i++) t.append((char) (d[off + HEADER + i] & 0xFF));
        String title = t.toString().trim();
        int region = d[off + HEADER + 0x19] & 0xFF;
        if (region != 0x01) return 0;                 // USA only: the Japanese releases keep things at other addresses
        if (title.equals("MEGAMAN X")) return 1;
        if (title.equals("MEGAMAN X2")) return 2;
        if (title.equals("MEGAMAN X3")) return 3;
        return 0;
    }

    /** The header's revision byte (0 = first release; the later Mega Man X is 1). */
    static int revision(byte[] d, int off) { return d[off + HEADER + 0x1B] & 0xFF; }
}

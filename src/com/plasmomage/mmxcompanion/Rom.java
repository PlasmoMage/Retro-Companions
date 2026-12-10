package com.plasmomage.mmxcompanion;

/** Tells the pack's games apart by the SNES cartridge header (see Pack and docs/TEMPLATE.md), so one app can play several. */
final class Rom {
    private Rom() { }

    /** Where the internal header sits: 0x7FC0 for LoROM, 0xFFC0 for HiROM. A 21-character title, then map mode, type, sizes,
     *  region (+0x19) and version (+0x1B). */
    static final int[] HEADERS = { 0x7FC0, 0xFFC0 };

    /** The pack's number for this ROM (1, 2 ...), or 0 if it is none of the pack's games. d[off ..] is the ROM without a copier header. */
    static int identify(byte[] d, int off, int len) {
        for (int h : HEADERS) {
            if (len < h + 0x20) continue;
            StringBuilder t = new StringBuilder();
            for (int i = 0; i < 21; i++) t.append((char) (d[off + h + i] & 0xFF));
            String title = t.toString().trim();
            int region = d[off + h + 0x19] & 0xFF;
            for (int i = 0; i < Pack.ids.length; i++)
                if (title.equals(Pack.titles[i]) && (Pack.regions[i] < 0 || Pack.regions[i] == region)) return Pack.ids[i];
        }
        return 0;
    }
}

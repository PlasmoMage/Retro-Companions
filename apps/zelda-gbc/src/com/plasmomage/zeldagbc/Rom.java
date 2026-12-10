package com.plasmomage.zeldagbc;

/** Tells the three Game Boy Color Zeldas apart by the cartridge header, so one app can play all of them. */
final class Rom {
    private Rom() { }

    static final int LA = 1, AGES = 2, SEASONS = 3;
    static final String[] FILES = { "", "la.gbc", "ages.gbc", "seasons.gbc" };
    static final String[] NAMES = { "", "Link's Awakening DX", "Oracle of Ages", "Oracle of Seasons" };

    /**
     * 1 Link's Awakening DX (USA/Europe, any revision), 2 Oracle of Ages (USA), 3 Oracle of Seasons (USA); 0 for anything else.
     * The header holds the title at 0x134 and the four-letter game code at 0x13F. Other languages keep their data at other
     * addresses, so the companion would read the wrong bytes: they are turned away.
     */
    static int identify(byte[] d, int off, int len) {
        if (len < 0x150) return 0;
        StringBuilder t = new StringBuilder();
        for (int i = 0x134; i < 0x143; i++) { int c = d[off + i] & 0xFF; t.append(c >= 0x20 && c < 0x7F ? (char) c : ' '); }
        String h = t.toString();
        if (h.startsWith("ZELDA") && h.substring(11, 15).equals("AZLE")) return LA;
        if (h.startsWith("ZELDA NAYRU") && h.substring(11, 15).equals("AZ8E")) return AGES;
        if (h.startsWith("ZELDA DIN") && h.substring(11, 15).equals("AZ7E")) return SEASONS;
        return 0;
    }
}

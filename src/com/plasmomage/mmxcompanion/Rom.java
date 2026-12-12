package com.plasmomage.mmxcompanion;

import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.util.zip.CRC32;

/**
 * Tells the pack's games apart (see Pack and docs/TEMPLATE.md), so one app can play several:
 * SNES by the cartridge header's title and region, NES by the CRC32 of the file without its 16-byte iNES header,
 * GBA by the game code (0xAC) and title (0xA0) in the cartridge header, NDS by the game code (0x0C) and title (0x00).
 */
final class Rom {
    private Rom() { }

    /** How much of the start of a file identify needs: a HiROM header (0xFFC0) behind a 512-byte copier header. */
    static final int HEAD = 0x10200;
    /** Where the SNES internal header sits: 0x7FC0 for LoROM, 0xFFC0 for HiROM. A 21-character title, then map mode, type,
     *  sizes, region (+0x19) and version (+0x1B). */
    static final int[] HEADERS = { 0x7FC0, 0xFFC0 };

    static boolean isNes(byte[] h, int n) { return n >= 16 && h[0] == 'N' && h[1] == 'E' && h[2] == 'S' && h[3] == 0x1A; }
    /** A Genesis / Mega Drive ROM: "SEGA" at 0x100 (or 0x101). Interleaved .smd dumps don't have it there. */
    static boolean isMd(byte[] h, int n) {
        if (n < 0x190) return false;
        for (int o = 0x100; o <= 0x101; o++) if (h[o] == 'S' && h[o + 1] == 'E' && h[o + 2] == 'G' && h[o + 3] == 'A') return true;
        return false;
    }
    /** The Genesis header's serial ("GM 00001009-00" at 0x180), printable ASCII, trimmed; "" if there is none. */
    static String mdSerial(byte[] h, int n) {
        if (n < 0x18E) return "";
        StringBuilder b = new StringBuilder();
        for (int i = 0x180; i < 0x18E; i++) { int c = h[i] & 0xFF; b.append(c >= 0x20 && c < 0x7F ? (char) c : ' '); }
        return b.toString().trim();
    }
    /** The GBA header's fixed byte (0x96 at 0xB2) and the start of the ARM branch at 0. */
    static boolean isGba(byte[] h, int n) { return n >= 0xC0 && (h[0xB2] & 0xFF) == 0x96 && (h[3] & 0xFF) == 0xEA; }
    /** The NDS header: the unit code (0x12) is 0 (DS) or 2/3 (DSi), and the ARM9 entry address (0x24) is in main RAM. */
    static boolean isNds(byte[] h, int n) {
        if (n < 0x200) return false;
        int u = h[0x12] & 0xFF, e = h[0x27] & 0xFF;
        return (u == 0 || u == 2 || u == 3) && e == 0x02 && h[0x15] == 0 && (h[0x0C] & 0xFF) >= 'A' && (h[0x0C] & 0xFF) <= 'Z';
    }
    /** A SNES file whose size is 512 past a multiple of 1 KB starts with a copier's header, which is dropped. */
    static int copierSkip(byte[] h, int n, long total) { return !isNes(h, n) && !isGba(h, n) && !isNds(h, n) && total % 1024 == 512 ? 512 : 0; }

    private static String text(byte[] d, int off, int len) {
        StringBuilder t = new StringBuilder();
        for (int i = 0; i < len; i++) { int c = d[off + i] & 0xFF; if (c == 0) break; t.append((char) c); }
        return t.toString().trim();
    }

    /**
     * The pack's number for this ROM (1, 2 ...), or 0 if it is none of the pack's games.
     * head[0 .. n) is the start of the file as stored (copier header included), total its size, and crc the CRC32 of
     * everything after the first 16 bytes (only looked at for NES).
     */
    static int identify(byte[] head, int n, long total, long crc) {
        if (isNes(head, n)) {
            for (int i = 0; i < Pack.ids.length; i++)
                if (Pack.systems[i] == Sys.NES && Pack.crcs[i] == crc) return Pack.ids[i];
            return 0;
        }
        if (isGba(head, n)) {
            String code = text(head, 0xAC, 4), title = text(head, 0xA0, 12);
            for (int i = 0; i < Pack.ids.length; i++)
                if (Pack.systems[i] == Sys.GBA && code.equals(Pack.codes[i]) && (Pack.titles[i].isEmpty() || title.equals(Pack.titles[i])))
                    return Pack.ids[i];
            return 0;
        }
        if (isNds(head, n)) {
            String code = text(head, 0x0C, 4), title = text(head, 0x00, 12);
            for (int i = 0; i < Pack.ids.length; i++)
                if (Pack.systems[i] == Sys.NDS && code.equals(Pack.codes[i]) && (Pack.titles[i].isEmpty() || title.equals(Pack.titles[i])))
                    return Pack.ids[i];
            return 0;
        }
        int off = copierSkip(head, n, total);
        for (int h : HEADERS) {
            if (n < off + h + 0x20) continue;
            String title = text(head, off + h, 21);
            int region = head[off + h + 0x19] & 0xFF;
            for (int i = 0; i < Pack.ids.length; i++)
                if (Pack.systems[i] == Sys.SNES && title.equals(Pack.titles[i]) && (Pack.regions[i] < 0 || Pack.regions[i] == region))
                    return Pack.ids[i];
        }
        return 0;
    }

    /** identify for a file on disk. Reads only the start, unless it is an NES ROM (then all of it, for the CRC). */
    static int identify(File f) throws java.io.IOException {
        byte[] head = new byte[HEAD];
        InputStream in = new FileInputStream(f);
        try {
            int n = 0, r;
            while (n < head.length && (r = in.read(head, n, head.length - n)) > 0) n += r;
            long crc = 0;
            if (isNes(head, n)) {
                CRC32 c = new CRC32(); c.update(head, 16, n - 16);
                byte[] buf = new byte[1 << 16];
                while ((r = in.read(buf)) > 0) c.update(buf, 0, r);
                crc = c.getValue();
            }
            return identify(head, n, f.length(), crc);
        } finally { in.close(); }
    }
}

package com.plasmomage.mmxcompanion;

import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.util.zip.CRC32;

/**
 * Tells the pack's games apart (see Pack and docs/TEMPLATE.md), so one app can play several:
 * SNES by the cartridge header's title and region, NES by the CRC32 of the file without its 16-byte iNES header,
 * GBA by the game code (0xAC) and title (0xA0) in the cartridge header, NDS by the game code (0x0C) and title (0x00).
 * Game Boy (in the one app only) by the header title (0x134), game code (0x13F), Color flag (0x143) and global checksum (0x14E).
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
    /** The Game Boy header: the 48-byte logo at 0x104 starts CE ED 66 66, and the header checksum at 0x14D matches 0x134-0x14C. */
    /** An N64 ROM's first 0x40 bytes (its header) in the N64's order, from a .z64 (big-endian), .v64 (16-bit words
     *  swapped) or .n64 (32-bit words reversed) dump; null if h starts with none of the three. */
    static byte[] n64Header(byte[] h, int n) {
        if (n < 0x40) return null;
        int a = h[0] & 0xFF, b = h[1] & 0xFF, c = h[2] & 0xFF, d = h[3] & 0xFF;
        int swap = a == 0x80 && b == 0x37 && c == 0x12 && d == 0x40 ? 0 : a == 0x37 && b == 0x80 && c == 0x40 && d == 0x12 ? 1
            : a == 0x40 && b == 0x12 && c == 0x37 && d == 0x80 ? 3 : -1;
        if (swap < 0) return null;
        byte[] o = new byte[0x40];
        for (int i = 0; i < 0x40; i++) o[i] = h[i ^ swap];
        return o;
    }
    static boolean isN64(byte[] h, int n) { return n64Header(h, n) != null; }
    static boolean isGb(byte[] h, int n) {
        if (n < 0x150 || (h[0x104] & 0xFF) != 0xCE || (h[0x105] & 0xFF) != 0xED || (h[0x106] & 0xFF) != 0x66 || (h[0x107] & 0xFF) != 0x66) return false;
        int x = 0;
        for (int i = 0x134; i <= 0x14C; i++) x = (x - (h[i] & 0xFF) - 1) & 0xFF;
        return x == (h[0x14D] & 0xFF);
    }
    /** The four-letter game code that Color-era cartridges keep at 0x13F - 0x142 ("AZ8E"), or "": only when 0x143 is the
     *  Color flag (bit 7) and all four are capital letters or digits. */
    static String gbCode(byte[] h, int n) {
        if (n < 0x150 || (h[0x143] & 0x80) == 0) return "";
        String c = text(h, 0x13F, 4);
        return c.matches("[A-Z0-9]{4}") ? c : "";
    }
    /** The Game Boy header title, up to its first 0: 0x134 to 0x143 on an old cartridge, to 0x142 when 0x143 is the Color
     *  flag, and to 0x13E when a game code follows it ("ZELDA NAYRU" + "AZ8E"). */
    static String gbTitle(byte[] h, int n) {
        if (n < 0x150) return "";
        int end = !gbCode(h, n).isEmpty() ? 0x13F : (h[0x143] & 0x80) != 0 ? 0x143 : 0x144;
        StringBuilder t = new StringBuilder();
        for (int i = 0x134; i < end; i++) { int c = h[i] & 0xFF; if (c == 0) break; t.append(c >= 0x20 && c < 0x7F ? (char) c : ' '); }
        return t.toString().trim();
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

    /** What the one app knows about a loaded ROM, for matching packs (Packs.plays) and the GAME page. Each is "" (or -1)
     *  when the system has none: crc is the CRC32 in hex (NES: without the iNES header; SNES: without a copier header);
     *  serial the Genesis header serial; code the GBA or DS game code; titles the header titles (SNES: the LoROM and the
     *  HiROM place, the likelier one first, with its region byte in regions). Game Boy: the header title and game code, cgb the Color flag
     *  (0x80 plays on both, 0xC0 Color only, else 0) and sum the global checksum in hex ("1F2E"). */
    /** For a Wii game no pack reads: how it holds the Wii Remote (Native.setWiimote), by its game ID. Written by hand:
     *  Metroid: Other M (R3O) is played sideways with no Nunchuk and refuses one; any other game gets the Nunchuk. */
    static int wiimoteOf(String code) { return code != null && code.startsWith("R3O") ? 2 : 1; }

    static final class Facts {
        String crc = "", serial = "", code = "", sum = "";
        int cgb = -1, rev = -1;   // rev: a GameCube disc's revision
        String[] titles = new String[0];
        int[] regions = new int[0];
        String title() { return titles.length > 0 ? titles[0] : ""; }
        org.json.JSONObject json() {
            org.json.JSONObject j = new org.json.JSONObject();
            try {
                j.put("crc", crc).put("serial", serial).put("code", code).put("header", title());
                org.json.JSONArray t = new org.json.JSONArray(), r = new org.json.JSONArray();
                for (int i = 0; i < titles.length; i++) { t.put(titles[i]); r.put(regions[i]); }
                j.put("titles", t).put("regions", r);
                if (cgb >= 0) j.put("cgb", cgb).put("sum", sum);
                if (rev >= 0) j.put("rev", rev);
            } catch (Exception ignored) { }
            return j;
        }
        static Facts of(String json) {
            Facts f = new Facts();
            try {
                org.json.JSONObject j = new org.json.JSONObject(json == null ? "{}" : json);
                f.crc = j.optString("crc"); f.serial = j.optString("serial"); f.code = j.optString("code");
                f.cgb = j.optInt("cgb", -1); f.sum = j.optString("sum"); f.rev = j.optInt("rev", -1);
                org.json.JSONArray t = j.optJSONArray("titles"), r = j.optJSONArray("regions");
                int n = t == null ? 0 : t.length();
                f.titles = new String[n]; f.regions = new int[n];
                for (int i = 0; i < n; i++) { f.titles[i] = t.optString(i); f.regions[i] = r == null ? -1 : r.optInt(i, -1); }
            } catch (Exception ignored) { }
            return f;
        }
    }

    /** A PS1 disc's serial as people write it, from the core's CdromId: "SCUS94228" becomes "SCUS-94228"; "" if none. */
    static String psxSerial(String id) {
        if (id == null) return "";
        String t = id.trim().toUpperCase(java.util.Locale.ROOT);
        if (!t.matches("[A-Z]{4}[0-9]{3,5}")) return t.matches("[A-Z0-9_\\-.]{1,16}") ? t : "";
        return t.substring(0, 4) + "-" + t.substring(4);
    }
    /** Serials compared without their punctuation: "SCUS-94228", "SCUS_942.28" and "SCUS94228" are the same disc. */
    static String bareSerial(String s) { return s == null ? "" : s.toUpperCase(java.util.Locale.ROOT).replaceAll("[^A-Z0-9]", ""); }

    /** The SNES header at h looks real: its checksum and complement add up to 0xFFFF. */
    private static boolean snesSum(byte[] d, int h) {
        int c = (d[h + 0x1C] & 0xFF) | (d[h + 0x1D] & 0xFF) << 8, s = (d[h + 0x1E] & 0xFF) | (d[h + 0x1F] & 0xFF) << 8;
        return (c ^ s) == 0xFFFF;
    }
    /** Facts for a ROM of system sys whose start (any copier header already dropped) is head[0 .. n) and whose CRC32 is crc. */
    static Facts facts(Sys sys, byte[] head, int n, long crc) {
        Facts f = new Facts();
        f.crc = String.format(java.util.Locale.ROOT, "%08X", crc);
        if (sys == Sys.MD) f.serial = mdSerial(head, n);
        else if (sys == Sys.GBA && n >= 0xC0) { f.code = text(head, 0xAC, 4); f.titles = new String[] { text(head, 0xA0, 12) }; f.regions = new int[] { -1 }; }
        else if (sys == Sys.N64 && isN64(head, n)) {           // the game code ("NM6E": cartridge, game, region) and the title
            byte[] h = n64Header(head, n);
            f.code = text(h, 0x3B, 4); f.titles = new String[] { text(h, 0x20, 20) }; f.regions = new int[] { -1 };
        }
        else if (sys == Sys.NDS && n >= 0x200) { f.code = text(head, 0x0C, 4); f.titles = new String[] { text(head, 0x00, 12) }; f.regions = new int[] { -1 }; }
        else if (sys == Sys.GB && n >= 0x150) {
            f.titles = new String[] { gbTitle(head, n) }; f.regions = new int[] { -1 }; f.code = gbCode(head, n);
            int c = head[0x143] & 0xFF; f.cgb = c == 0x80 || c == 0xC0 ? c : 0;
            f.sum = String.format(java.util.Locale.ROOT, "%02X%02X", head[0x14E] & 0xFF, head[0x14F] & 0xFF);
        }
        else if (sys == Sys.SNES) {
            java.util.List<Integer> at = new java.util.ArrayList<Integer>();
            for (int h : HEADERS) if (n >= h + 0x20) { if (snesSum(head, h)) at.add(0, h); else at.add(h); }
            f.titles = new String[at.size()]; f.regions = new int[at.size()];
            for (int i = 0; i < at.size(); i++) { f.titles[i] = text(head, at.get(i), 21); f.regions[i] = head[at.get(i) + 0x19] & 0xFF; }
        }
        return f;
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

    /** A PSP disc image's game ID as people write it ("ULUS-10068"), from PSP_GAME/PARAM.SFO's DISC_ID; "" if it has none.
     *  The image is a plain ISO (2048-byte sectors) or a CSO (CISO: deflated blocks with an index). */
    static String pspSerial(File f) {
        try (java.io.RandomAccessFile r = new java.io.RandomAccessFile(f, "r")) {
            Sectors d = new Sectors(r);
            byte[] pvd = d.read(16L * 2048, 2048);
            if (pvd[1] != 'C' || pvd[2] != 'D' || pvd[3] != '0') return "";
            long[] e = { le32(pvd, 156 + 2), le32(pvd, 156 + 10) };
            for (String part : new String[] { "PSP_GAME", "PARAM.SFO" }) { e = isoFind(d, e[0], e[1], part); if (e == null) return ""; }
            if (e[1] > 1 << 16) return "";
            byte[] s = d.read(e[0] * 2048, (int) e[1]);
            if (s.length < 20 || s[0] != 0 || s[1] != 'P' || s[2] != 'S' || s[3] != 'F') return "";
            int keys = (int) le32(s, 8), data = (int) le32(s, 12), n = (int) le32(s, 16);
            for (int i = 0; i < n && 20 + 16 * i + 16 <= s.length; i++) {
                int o = 20 + 16 * i, ko = (s[o] & 0xFF) | (s[o + 1] & 0xFF) << 8, len = (int) le32(s, o + 4), dof = (int) le32(s, o + 12);
                if (keys + ko >= s.length || !"DISC_ID".equals(text(s, keys + ko, Math.min(16, s.length - keys - ko))) || data + dof + len > s.length) continue;
                String t = text(s, data + dof, Math.min(len, 16)).toUpperCase(java.util.Locale.ROOT);
                return t.matches("[A-Z]{4}[0-9]{5}") ? t.substring(0, 4) + "-" + t.substring(4) : t.matches("[A-Z0-9\\-]{1,16}") ? t : "";
            }
        } catch (Exception ignored) { }
        return "";
    }
    /** A GameCube or Wii disc image's header (the first 0x80 bytes of the disc), or null if f is neither: a plain .iso /
     *  .gcm (the header at 0), Dolphin's .rvz or .wia (the header kept whole in the file's disc block, at 0x58), a .ciso (at
     *  0x8000, after its block map), a .gcz (its first block, deflated unless stored) or a .wbfs (at 0x200, after the WBFS
     *  header). isWii tells the two apart. */
    static byte[] gcDisc(File f) {
        try (java.io.RandomAccessFile r = new java.io.RandomAccessFile(f, "r")) {
            byte[] m = new byte[0x80]; r.readFully(m, 0, 8);
            long at = 0;
            if ((m[0] == 'R' || m[0] == 'W') && m[1] == (m[0] == 'R' ? 'V' : 'I') && m[2] == (m[0] == 'R' ? 'Z' : 'A') && m[3] == 1) at = 0x58;
            else if (m[0] == 'C' && m[1] == 'I' && m[2] == 'S' && m[3] == 'O') at = 0x8000;
            else if (m[0] == 'W' && m[1] == 'B' && m[2] == 'F' && m[3] == 'S') at = 0x200;
            else if ((m[0] & 0xFF) == 0x01 && (m[1] & 0xFF) == 0xC0 && (m[2] & 0xFF) == 0x0B && (m[3] & 0xFF) == 0xB1) {   // GCZ
                byte[] h = new byte[32]; r.seek(0); r.readFully(h);
                long blocks = le32(h, 28);
                if (blocks <= 0 || blocks > 1 << 24) return null;
                byte[] p = new byte[16]; r.seek(32); r.readFully(p);
                long b0 = le32(p, 0) | le32(p, 4) << 32, b1 = blocks > 1 ? le32(p, 8) | (le32(p, 12) << 32) : -1;
                long data = 32 + blocks * 12, start = b0 & ~(1L << 63), len = (b1 >= 0 ? b1 & ~(1L << 63) : start + 0x8000) - start;
                byte[] c = new byte[(int) Math.min(Math.max(len, 0x80), 0x10000)]; r.seek(data + start); r.readFully(c, 0, (int) Math.min(c.length, r.length() - data - start));
                if ((b0 & (1L << 63)) != 0) System.arraycopy(c, 0, m, 0, 0x80);
                else { java.util.zip.Inflater z = new java.util.zip.Inflater(); z.setInput(c); if (z.inflate(m) < 0x80) return null; z.end(); }
                at = -1;
            }
            if (at >= 0) { r.seek(at); r.readFully(m); }
            int magic = (m[0x1C] & 0xFF) << 24 | (m[0x1D] & 0xFF) << 16 | (m[0x1E] & 0xFF) << 8 | (m[0x1F] & 0xFF);
            if (magic != 0xC2339F3D && !isWii(m)) return null;
            for (int i = 0; i < 6; i++) if (!Character.isLetterOrDigit(m[i])) return null;
            return m;
        } catch (Exception e) { return null; }
    }
    /** A disc header (gcDisc) is a Wii disc's: 5D1C9EA3 at 0x18 (a GameCube disc has C2339F3D at 0x1C). */
    static boolean isWii(byte[] h) {
        return h != null && h.length >= 0x20 && (h[0x18] & 0xFF) == 0x5D && (h[0x19] & 0xFF) == 0x1C && (h[0x1A] & 0xFF) == 0x9E && (h[0x1B] & 0xFF) == 0xA3;
    }
    /** The game ID ("GM8E01"), its revision and its title, from a disc header (gcDisc), into f. */
    static void gcFacts(byte[] h, Facts f) {
        f.code = text(h, 0, 6); f.rev = h[7] & 0xFF;
        f.titles = new String[] { text(h, 0x20, 0x60) }; f.regions = new int[] { -1 };
    }
    private static long le32(byte[] b, int o) { return (b[o] & 0xFFL) | (b[o + 1] & 0xFFL) << 8 | (b[o + 2] & 0xFFL) << 16 | (b[o + 3] & 0xFFL) << 24; }
    /** An ISO 9660 directory's entry called name: { first sector, size }, or null. */
    private static long[] isoFind(Sectors d, long lba, long size, String name) throws java.io.IOException {
        if (size > 1 << 20) return null;
        byte[] b = d.read(lba * 2048, (int) size);
        for (int i = 0; i < b.length; ) {
            int len = b[i] & 0xFF;
            if (len == 0) { i = (i / 2048 + 1) * 2048; continue; }
            if (i + 33 > b.length) break;
            int nl = b[i + 32] & 0xFF;
            String n = new String(b, i + 33, Math.min(nl, b.length - i - 33), java.nio.charset.StandardCharsets.ISO_8859_1);
            int semi = n.indexOf(';'); if (semi >= 0) n = n.substring(0, semi);
            if (n.equalsIgnoreCase(name)) return new long[] { le32(b, i + 2), le32(b, i + 10) };
            i += len;
        }
        return null;
    }
    /** Bytes of a disc image by position, from a plain ISO or through a CSO's block index. */
    private static final class Sectors {
        final java.io.RandomAccessFile r; long[] index; int block, align;
        Sectors(java.io.RandomAccessFile r) throws java.io.IOException {
            this.r = r;
            byte[] h = new byte[24]; r.seek(0); r.readFully(h);
            if (h[0] == 'C' && h[1] == 'I' && h[2] == 'S' && h[3] == 'O') {
                long total = le32(h, 8) | le32(h, 12) << 32; block = (int) le32(h, 16); align = h[21] & 0xFF;
                if (block < 2048 || block > 1 << 20 || total <= 0 || total / block > 1 << 22) throw new java.io.IOException("bad cso");
                int n = (int) ((total + block - 1) / block) + 1;
                byte[] t = new byte[n * 4]; r.seek(24); r.readFully(t);
                index = new long[n];
                for (int i = 0; i < n; i++) index[i] = le32(t, i * 4);
            }
        }
        byte[] read(long pos, int len) throws java.io.IOException {
            byte[] out = new byte[len];
            if (index == null) { r.seek(pos); r.readFully(out); return out; }
            for (int got = 0; got < len; ) {
                long p = pos + got; int bi = (int) (p / block), in = (int) (p % block);
                if (bi + 1 >= index.length) throw new java.io.IOException("past the end");
                long a = (index[bi] & 0x7FFFFFFFL) << align, z = (index[bi + 1] & 0x7FFFFFFFL) << align;
                byte[] raw = new byte[(int) Math.min(z - a, block + 1024)]; r.seek(a); r.readFully(raw);
                byte[] blk;
                if ((index[bi] & 0x80000000L) != 0) blk = raw;
                else {
                    java.util.zip.Inflater inf = new java.util.zip.Inflater(true);
                    inf.setInput(raw); blk = new byte[block];
                    try { inf.inflate(blk); } catch (java.util.zip.DataFormatException x) { throw new java.io.IOException(x); } finally { inf.end(); }
                }
                int n = Math.min(len - got, block - in);
                System.arraycopy(blk, in, out, got, n); got += n;
            }
            return out;
        }
    }
}

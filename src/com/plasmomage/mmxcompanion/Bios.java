package com.plasmomage.mmxcompanion;

import android.content.Context;
import android.net.Uri;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

/**
 * An optional PS1 BIOS file, picked by the user (the app ships none). Without one, PCSX ReARMed runs its built-in BIOS.
 * Files are checked the way the core checks them (512 KB, the BIOS's first instruction or "PS compatible" at 0x12C) and
 * kept in files/bios as bios-us.bin, bios-eu.bin or bios-jp.bin, by the region letter that ends the BIOS's version
 * string at 0x7FF52 ("System ROM Version 4.1 12/16/97 A"). That folder is the PS1 core's system folder; in its "auto"
 * mode it uses the BIOS of the game's region, or the built-in one if there is none.
 */
final class Bios {
    static final int SIZE = 512 * 1024;
    static final String[][] REGIONS = { { "A", "us", "USA" }, { "E", "eu", "Europe" }, { "J", "jp", "Japan" } };
    /** A file was added or removed: the PS1 core must be started afresh to see it (Emu does this). */
    static volatile boolean changed;

    static File dir(Context c) { return new File(c.getFilesDir(), "bios"); }

    /** Checks a BIOS image; returns { error } or { null, region code, version text }. */
    static String[] check(byte[] b, int n) {
        if (n != SIZE) return new String[] { "That is not a PS1 BIOS: a BIOS file is exactly 512 KB." };
        boolean ok = b[1] == 0x00 && b[2] == 0x08 && b[3] == 0x3c && b[4] == 0x3f;
        String compat = "PS compatible";
        if (!ok) { ok = true; for (int i = 0; i < compat.length(); i++) ok &= b[0x12c + i] == compat.charAt(i); }
        if (!ok) return new String[] { "That is not a PS1 BIOS (its start is not a PlayStation BIOS)." };
        String code = "us";                                   // as the core does: no region letter counts as USA
        if (b[0x7ff51] == ' ') for (String[] r : REGIONS) if (b[0x7ff52] == r[0].charAt(0)) code = r[1];
        int end = 0x7ff53, start = end;
        while (start > 0x7ff00 && b[start - 1] >= 0x20 && b[start - 1] < 0x7f) start--;
        String version = "";
        try { version = new String(b, start, end - start, "ISO-8859-1").trim(); } catch (Exception ignored) { }
        return new String[] { null, code, version };
    }

    /** Copies the picked file in after checking it; returns an error, or null when it was added. */
    static String add(Context c, Uri u) {
        byte[] b = new byte[SIZE + 1];
        int n = 0;
        try (InputStream in = c.getContentResolver().openInputStream(u)) {
            for (int r; n < b.length && (r = in.read(b, n, b.length - n)) > 0; ) n += r;
        } catch (Exception e) { return "Could not read that file."; }
        String[] r = check(b, n);
        if (r[0] != null) return r[0];
        File d = dir(c); d.mkdirs();
        File tmp = new File(d, "new.part"), to = new File(d, "bios-" + r[1] + ".bin");
        try (OutputStream o = new FileOutputStream(tmp)) { o.write(b, 0, SIZE); } catch (Exception e) { tmp.delete(); return "Could not save the BIOS."; }
        to.delete();
        if (!tmp.renameTo(to)) { tmp.delete(); return "Could not save the BIOS."; }
        changed = true;
        return null;
    }

    static void remove(Context c, String code) {
        for (String[] r : REGIONS) if (r[1].equals(code) && new File(dir(c), "bios-" + code + ".bin").delete()) changed = true;
    }

    /** The BIOS files in the app: [{ "code": "us", "region": "USA", "version": "System ROM Version 4.1 12/16/97 A" }]. */
    static JSONArray list(Context c) {
        JSONArray a = new JSONArray();
        for (String[] r : REGIONS) {
            File f = new File(dir(c), "bios-" + r[1] + ".bin");
            if (!f.isFile()) continue;
            byte[] b = new byte[SIZE]; int n = 0;
            try (FileInputStream in = new FileInputStream(f)) { for (int k; n < SIZE && (k = in.read(b, n, SIZE - n)) > 0; ) n += k; } catch (Exception e) { continue; }
            String[] ck = check(b, n);
            try { a.put(new JSONObject().put("code", r[1]).put("region", r[2]).put("version", ck[0] == null ? ck[2] : "")); } catch (Exception ignored) { }
        }
        return a;
    }
}

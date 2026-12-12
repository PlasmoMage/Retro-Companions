package com.plasmomage.mmxcompanion;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * The one app's companion packs (docs/PLAN_ONE_APP.md, "What a pack is"). A pack is a folder with pack.json at its root:
 *   id            a-z 0-9 and -, at most 32 characters; names its folder, its settings and its write permission
 *   name, version shown to the player
 *   games         [{ "id": 1, "system": "nes", "crc32": "6EE4BB0A" }, ...]: NES by the CRC32 of the ROM without its iNES header;
 *                 Genesis by the serial in its header ({ "system": "md", "serial": "GM 00001009-00" }); SNES by the header
 *                 title and region ({ "header": "MEGAMAN X", "region": 1 }; "system" defaults to "snes"); GBA and DS by the
 *                 game code and header title ({ "system": "gba", "code": "AREE", "header": "MEGAMAN_BN" }); PS1 by the disc's
 *                 serial ({ "system": "psx", "serial": "SCUS-94228" }, punctuation ignored); any by "crc32"
 *   scripts       its scripts, in load order (they run in a Web Worker: assets/packworker.js)
 *   tickHz        how often update() runs, 1-30 (default 6)
 *   writesMemory  true if it may write to the game's memory (only after the player agrees)
 *   rom           "all" if it reads the whole ROM (up to 32 MB); otherwise it gets the first 4 MB
 * The per-series apps' fields in the same file (appId, keystore ...) are ignored here, so one folder in packs/ serves both.
 *
 * Built-in packs are in the APK under assets/packs/ID/; packs from the catalog (Catalog) go in files/packs/ID/ and
 * win over a built-in one with the same id unless that one is newer. Both are treated alike: nothing in a pack is trusted (LinkActivity.PageServer).
 */
final class Packs {
    private Packs() { }

    /** A pack that plays the loaded game. */
    static final class Info {
        String id, name, version;
        /** The pack's number for the game (games[].id), handed to its setGame. */
        int game;
        int tickHz = 6;
        boolean writes, builtIn;
        /** pack.json "rom": "all": the pack reads the whole ROM (up to 32 MB), not just its first 4 MB. */
        boolean romAll;
        /** files/packs/ID for a downloaded pack; null for a built-in one (assets/packs/ID). */
        File dir;
        final List<String> scripts = new ArrayList<String>();
        boolean style;
    }

    static final int MAX_FILE = 8 << 20;

    /** A path inside a pack: letters, digits, - _ . and / only, no empty, . or .. parts. Null if it is not one. */
    static String cleanPath(String p) {
        if (p == null || p.isEmpty() || p.length() > 200 || !p.matches("[A-Za-z0-9_.\\-/]+")) return null;
        for (String part : p.split("/", -1)) if (part.isEmpty() || part.equals(".") || part.equals("..")) return null;
        return p;
    }

    static byte[] readAll(InputStream in, int max) throws java.io.IOException {
        try {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) { o.write(b, 0, n); if (o.size() > max) throw new java.io.IOException("too big"); }
            return o.toByteArray();
        } finally { in.close(); }
    }

    /** A file of the pack, or null. */
    static InputStream open(Context c, Info p, String path) {
        path = cleanPath(path);
        if (path == null) return null;
        try {
            if (p.dir != null) {
                File f = new File(p.dir, path);
                if (!f.getCanonicalPath().startsWith(p.dir.getCanonicalPath() + File.separator) || !f.isFile() || f.length() > MAX_FILE) return null;
                return new FileInputStream(f);
            }
            return c.getAssets().open("packs/" + p.id + "/" + path);
        } catch (Exception e) { return null; }
    }

    /** The pack for a game of system sys with the ROM facts f, or null. A downloaded pack wins over a built-in
     *  one, unless the app has a newer version of the same pack built in. */
    static Info find(Context c, Sys sys, Rom.Facts f) {
        Info got = null;
        File root = new File(c.getFilesDir(), "packs");
        File[] dl = root.listFiles();
        if (dl != null) for (File d : dl) {
            if (!d.isDirectory()) continue;
            Info p = read(c, d.getName(), d, sys, f);
            if (p != null) { got = p; break; }
        }
        try {
            String[] ids = c.getAssets().list("packs");
            if (ids != null) for (String id : ids) {
                if (got != null && !got.id.equals(id)) continue;
                Info p = read(c, id, null, sys, f);
                if (p != null && (got == null || Catalog.cmp(p.version, got.version) > 0)) { p.builtIn = true; return p; }
            }
        } catch (Exception ignored) { }
        return got;
    }

    /** True if a pack.json games[] entry is this game. The same rules as Rom.identify for the per-series apps: NES by the
     *  CRC32; Genesis by the header serial; SNES by the header title ("header") and, if given, its region byte ("region");
     *  GBA and DS by the game code ("code") and, if given, the header title. A "crc32" in the entry matches on any system. */
    static boolean plays(JSONObject e, Sys sys, Rom.Facts f) {
        if (e == null || f == null || !sys.name.equals(e.optString("system", "snes"))) return false;
        String crc = e.optString("crc32");
        if (!f.crc.isEmpty() && crc.length() == 8 && f.crc.equalsIgnoreCase(crc)) return true;
        String serial = e.optString("serial").trim(), header = e.optString("header"), code = e.optString("code");
        if (sys == Sys.MD) return !f.serial.isEmpty() && f.serial.equals(serial);
        if (sys == Sys.PSX) return !f.serial.isEmpty() && Rom.bareSerial(f.serial).equals(Rom.bareSerial(serial));
        if (sys == Sys.SNES) {
            if (header.isEmpty()) return false;
            int region = e.optInt("region", -1);
            for (int i = 0; i < f.titles.length; i++) if (header.equals(f.titles[i]) && (region < 0 || region == f.regions[i])) return true;
            return false;
        }
        if (sys == Sys.GBA || sys == Sys.NDS) return !code.isEmpty() && code.equals(f.code) && (header.isEmpty() || header.equals(f.title()));
        return false;
    }
    private static Info read(Context c, String id, File dir, Sys sys, Rom.Facts f) {
        if (!id.matches("[a-z0-9\\-]{1,32}")) return null;
        Info p = new Info(); p.id = id; p.dir = dir;
        try {
            InputStream in = open(c, p, "pack.json");
            if (in == null) return null;
            JSONObject j = new JSONObject(new String(readAll(in, 1 << 20), "UTF-8"));
            if (!id.equals(j.optString("id"))) return null;                 // the folder must carry the pack it says it is
            JSONArray g = j.optJSONArray("games");
            if (g == null) return null;
            for (int i = 0; i < g.length() && p.game == 0; i++) {
                JSONObject e = g.optJSONObject(i);
                if (plays(e, sys, f)) p.game = Math.max(1, e.optInt("id", 1));
            }
            if (p.game == 0) return null;
            p.name = clip(j.optString("name", id), 60);
            p.version = clip(j.optString("version", ""), 20);
            p.tickHz = Math.max(1, Math.min(30, j.optInt("tickHz", 6)));
            p.writes = j.optBoolean("writesMemory", false);
            p.romAll = "all".equals(j.optString("rom"));
            JSONArray s = j.optJSONArray("scripts");
            if (s == null) { s = new JSONArray(); s.put("game.js"); }
            for (int i = 0; i < s.length() && i < 32; i++) {
                String path = cleanPath(s.optString(i));
                if (path != null && path.endsWith(".js")) p.scripts.add(path);
            }
            InputStream st = open(c, p, "style.css");
            if (st != null) { p.style = true; st.close(); }
            return p;
        } catch (Exception e) { return null; }
    }
    static String clip(String s, int n) { return s.length() > n ? s.substring(0, n) : s; }

    static String mime(String path) {
        String p = path.toLowerCase(Locale.ROOT);
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".gif")) return "image/gif";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    // ---------------------------------------------------------------- a pack's own settings (SHELL.store), and its write permission
    static SharedPreferences store(Context c, String id) { return c.getSharedPreferences("pack-" + id, Context.MODE_PRIVATE); }
    static final int STORE_KEYS = 500, STORE_KEY = 100, STORE_VALUE = 64 << 10;

    /** null: not asked yet; then true or false. */
    static Boolean writeAllowed(Context c, String id) {
        SharedPreferences p = Folders.prefs(c);
        return p.contains("packWrite:" + id) ? p.getBoolean("packWrite:" + id, false) : null;
    }
    static void setWriteAllowed(Context c, String id, boolean on) { Folders.prefs(c).edit().putBoolean("packWrite:" + id, on).apply(); }
}

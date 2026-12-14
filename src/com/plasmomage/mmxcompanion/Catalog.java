package com.plasmomage.mmxcompanion;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * The one app's pack catalog: catalog.json in the repo lists the packs, and each pack's
 * zip is attached to a GitHub release. The catalog is read over HTTPS from Pack.catalog; a zip is downloaded only from
 * under Pack.catalogFiles, must have the catalog's size and sha256 before anything in it is unpacked, and is unpacked
 * only into the pack's own folder, files/packs/ID: every path is checked (Packs.cleanPath: no "..", no absolute paths),
 * there are no links, and the number and size of files are limited. Its pack.json must carry the catalog's id and
 * version. A pack installed this way is no more trusted than any other (LinkActivity.PageServer).
 *
 * catalog.json:
 *   { "format": 1, "packs": [ { "id", "name", "version", "about", "url", "size", "sha256", "minApp", "writesMemory",
 *                               "games": [ { "system": "nes", "crc32": "0FCFC04D", "name": "Mega Man 2 (NES, USA)" },
 *                                          { "system": "md", "serial": "GM 00001009-00", "name": "..." },
 *                                          { "system": "snes", "header": "MEGAMAN X", "region": 1, "name": "..." },
 *                                          { "system": "gba", "code": "AREE", "header": "MEGAMAN_BN", "name": "..." },
 *                                          { "system": "gb", "header": "ZELDA", "code": "AZLE", "name": "..." } ] } ] }
 * tools/catalog.sh writes the entries from packs/ID.
 */
final class Catalog {
    private Catalog() { }

    static final int FORMAT = 1, MAX_CATALOG = 256 << 10, MAX_ZIP = 8 << 20, MAX_UNZIPPED = 24 << 20, MAX_FILES = 400;
    static final long DAY = 24L * 60 * 60 * 1000;

    static final class Entry {
        String id, name, version, about, url, sha256;
        long size;
        int minApp;
        boolean writes;
        /** The games it plays that this app can run: [{"system", "crc32", "name"}]. */
        final JSONArray games = new JSONArray();
    }

    // ---------------------------------------------------------------- the catalog
    /** The usable entries of a catalog: well formed, zips from under filesPrefix only, at least one game on one of systems. */
    static List<Entry> parse(String json, String filesPrefix, String[] systems) throws Exception {
        JSONObject j = new JSONObject(json);
        if (j.optInt("format", 0) != FORMAT) throw new Exception("this catalog needs a newer version of the app");
        List<Entry> out = new ArrayList<Entry>();
        Set<String> seen = new HashSet<String>();
        JSONArray a = j.optJSONArray("packs");
        if (a == null) return out;
        for (int i = 0; i < a.length() && i < 500; i++) {
            JSONObject o = a.optJSONObject(i);
            if (o == null) continue;
            Entry e = new Entry();
            e.id = o.optString("id");
            e.version = o.optString("version");
            e.url = o.optString("url");
            e.sha256 = o.optString("sha256").toLowerCase(Locale.ROOT);
            e.size = o.optLong("size", -1);
            if (!e.id.matches("[a-z0-9\\-]{1,32}") || !e.version.matches("[0-9]{1,4}(\\.[0-9]{1,4}){0,3}") || !seen.add(e.id)) continue;
            if (!Pack.packAllowed(e.id)) continue;                         // a franchise app lists only its own packs
            if (filesPrefix.isEmpty() || !e.url.startsWith(filesPrefix) || !e.url.substring(filesPrefix.length()).matches("[A-Za-z0-9._\\-]{1,64}/[A-Za-z0-9._\\-]{1,64}\\.zip")) continue;
            if (!e.sha256.matches("[0-9a-f]{64}") || e.size <= 0 || e.size > MAX_ZIP) continue;
            e.name = Packs.clip(o.optString("name", e.id), 60);
            e.about = Packs.clip(o.optString("about", ""), 300);
            e.minApp = o.optInt("minApp", 0);
            e.writes = o.optBoolean("writesMemory", false);
            JSONArray g = o.optJSONArray("games");
            if (g != null) for (int k = 0; k < g.length() && k < 200; k++) {
                JSONObject x = g.optJSONObject(k);
                if (Packs.listGame(o, x)) {                                // a checklist game: no ROM, any app can show it
                    e.games.put(new JSONObject().put("system", "checklist").put("name", Packs.clip(x.optString("name", ""), 80))
                        .put("label", Packs.clip(x.optString("label", ""), 24)));
                    continue;
                }
                if (x == null || !has(systems, x.optString("system"))) continue;
                String sys = x.optString("system"), crc = x.optString("crc32"), serial = x.optString("serial").trim(),
                    header = x.optString("header"), code = x.optString("code");
                int region = x.optInt("region", -1);
                boolean byCrc = crc.matches("[0-9A-Fa-f]{8}"), bySerial = (sys.equals("md") || sys.equals("psx")) && serial.matches("[\\x20-\\x7E]{1,16}");
                boolean byHeader = sys.equals("snes") && header.matches("[\\x20-\\x7E]{1,21}");
                boolean byGb = sys.equals("gb") && header.matches("[\\x20-\\x7E]{1,16}");
                String sum = x.optString("checksum");
                int cgb = x.optInt("cgb", -1);
                boolean byCode = (sys.equals("gba") || sys.equals("nds")) && code.matches("[0-9A-Z]{4}");
                if (!byCrc && !bySerial && !byHeader && !byCode && !byGb) continue;
                JSONObject o2 = new JSONObject().put("system", sys).put("name", Packs.clip(x.optString("name", ""), 80));
                if (byCrc) o2.put("crc32", crc.toUpperCase(Locale.ROOT));
                if (bySerial) o2.put("serial", serial);
                if (byHeader) { o2.put("header", header); if (region >= 0 && region < 256) o2.put("region", region); }
                if (byGb) {
                    o2.put("header", header);
                    if (code.matches("[0-9A-Z]{4}")) o2.put("code", code);
                    if (sum.matches("[0-9A-Fa-f]{4}")) o2.put("checksum", sum.toUpperCase(Locale.ROOT));
                    if (cgb == 0 || cgb == 0x80 || cgb == 0xC0) o2.put("cgb", cgb);
                }
                if (byCode) { o2.put("code", code); if (header.matches("[\\x20-\\x7E]{1,12}")) o2.put("header", header); }
                e.games.put(o2);
            }
            if (e.games.length() > 0) out.add(e);
        }
        return out;
    }
    static boolean has(String[] a, String s) { for (String x : a) if (x.equals(s)) return true; return false; }

    /** Compares dotted version numbers: negative if a is older than b. A version that isn't one counts as 0. */
    static int cmp(String a, String b) {
        String[] x = a == null ? new String[0] : a.split("\\."), y = b == null ? new String[0] : b.split("\\.");
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int p = i < x.length ? num(x[i]) : 0, q = i < y.length ? num(y[i]) : 0;
            if (p != q) return p < q ? -1 : 1;
        }
        return 0;
    }
    private static int num(String s) { try { return Integer.parseInt(s.trim()); } catch (Exception e) { return 0; } }

    // ---------------------------------------------------------------- downloads
    /** A file over HTTPS, at most max bytes. Redirects are followed (GitHub serves release files from another host); what
     *  comes back is checked by its hash, not by where it came from. */
    static byte[] get(String url, int max, String agent) throws IOException {
        if (!url.startsWith("https://")) throw new IOException("not https");
        java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
        try {
            c.setConnectTimeout(15000); c.setReadTimeout(30000);
            c.setInstanceFollowRedirects(true);
            c.setRequestProperty("User-Agent", agent);
            int st = c.getResponseCode();
            if (st != 200) throw new IOException("the server answered " + st);
            if (!c.getURL().getProtocol().equals("https")) throw new IOException("not https");
            return Packs.readAll(c.getInputStream(), max);
        } finally { c.disconnect(); }
    }

    static String sha256(byte[] b) throws Exception {
        byte[] d = MessageDigest.getInstance("SHA-256").digest(b);
        StringBuilder s = new StringBuilder();
        for (byte x : d) s.append(String.format(Locale.ROOT, "%02x", x & 0xff));
        return s.toString();
    }

    /** Checks a downloaded zip against its entry and installs it as packsDir/ID. Null if done, or why not. */
    static synchronized String install(File packsDir, Entry e, byte[] zip) {
        try {
            if (zip.length != e.size) return "the download has the wrong size (" + zip.length + " bytes, not " + e.size + ")";
            if (!sha256(zip).equals(e.sha256)) return "the download doesn't match the catalog's checksum (sha256)";
            if (!packsDir.isDirectory() && !packsDir.mkdirs()) return "no room for packs";
            File tmp = new File(packsDir, ".new-" + e.id), old = new File(packsDir, ".old-" + e.id), dir = new File(packsDir, e.id);
            delete(tmp); delete(old);
            String err = unpack(zip, tmp);
            if (err == null) err = checkPack(tmp, e);
            if (err != null) { delete(tmp); return err; }
            if (dir.exists() && !dir.renameTo(old)) { delete(tmp); return "the old version could not be moved"; }
            if (!tmp.renameTo(dir)) { old.renameTo(dir); delete(tmp); return "the pack could not be put in place"; }
            delete(old);
            return null;
        } catch (Exception x) { return "install failed: " + x.getMessage(); }
    }

    /** Unpacks a zip into dir (which must not exist yet). Null if done, or why not: the whole zip is refused if any one
     *  name in it is not a plain path inside the pack. */
    static String unpack(byte[] zip, File dir) throws IOException {
        if (!dir.mkdirs()) return "no room for the pack";
        String base = dir.getCanonicalPath() + File.separator;
        Set<String> names = new HashSet<String>();
        long total = 0; int files = 0;
        ZipInputStream z = new ZipInputStream(new ByteArrayInputStream(zip));
        try {
            byte[] b = new byte[16384];
            for (ZipEntry ze; (ze = z.getNextEntry()) != null; ) {
                String n = ze.getName();
                boolean isDir = n.endsWith("/");
                String path = Packs.cleanPath(isDir ? n.substring(0, n.length() - 1) : n);
                if (path == null) return "the zip holds a file outside the pack or with a strange name: " + Packs.clip(n, 60);
                if (!names.add(path.toLowerCase(Locale.ROOT))) return "the zip holds " + path + " twice";
                File f = new File(dir, path);
                if (!f.getCanonicalPath().startsWith(base)) return "the zip holds a file outside the pack: " + path;
                if (isDir) { f.mkdirs(); continue; }
                if (++files > MAX_FILES) return "the zip holds too many files";
                File p = f.getParentFile();
                if (p != null && !p.isDirectory() && !p.mkdirs()) return "could not make the folder for " + path;
                OutputStream o = new FileOutputStream(f);
                long one = 0;
                try {
                    for (int r; (r = z.read(b)) > 0; ) {
                        one += r; total += r;
                        if (one > Packs.MAX_FILE) return "a file in the zip is too big: " + path;
                        if (total > MAX_UNZIPPED) return "the pack is too big once unpacked";
                        o.write(b, 0, r);
                    }
                } finally { o.close(); }
            }
        } finally { z.close(); }
        return files == 0 ? "the zip is empty" : null;
    }

    /** The unpacked pack must say it is the catalog's pack, at the catalog's version. */
    static String checkPack(File dir, Entry e) {
        try {
            File pj = new File(dir, "pack.json");
            if (!pj.isFile()) return "the zip has no pack.json at its top";
            JSONObject j = new JSONObject(new String(Packs.readAll(new FileInputStream(pj), 1 << 20), "UTF-8"));
            if (!e.id.equals(j.optString("id"))) return "the zip holds another pack (" + Packs.clip(j.optString("id"), 32) + ")";
            if (!e.version.equals(j.optString("version"))) return "the zip holds version " + Packs.clip(j.optString("version"), 20) + ", not " + e.version;
            if (j.optJSONArray("games") == null) return "the pack lists no games";
            return null;
        } catch (Exception x) { return "the pack's pack.json can't be read"; }
    }

    static void delete(File f) {
        if (f == null || !f.exists()) return;
        File[] l = f.isDirectory() ? f.listFiles() : null;
        if (l != null) for (File c : l) delete(c);
        f.delete();
    }

    // ---------------------------------------------------------------- the app's side
    static File packsDir(Context c) { return new File(c.getFilesDir(), "packs"); }
    static File cacheFile(Context c) { return new File(c.getFilesDir(), "catalog.json"); }
    static SharedPreferences prefs(Context c) { return Folders.prefs(c); }
    /** Look for new packs and updates by itself, once a day (on by default). */
    static boolean auto(Context c) { return prefs(c).getBoolean("catalogAuto", true); }
    static long checked(Context c) { return prefs(c).getLong("catalogTime", 0); }
    static String lastError(Context c) { return prefs(c).getString("catalogError", ""); }

    /** Reads the catalog from the internet and keeps a copy. Null if done, or why not. */
    static String refresh(Context c) {
        String err = null;
        try {
            if (Pack.catalog.isEmpty()) return "this app has no catalog";
            String text = new String(get(Pack.catalog, MAX_CATALOG, Pack.agent), "UTF-8");
            parse(text, Pack.catalogFiles, Pack.librarySystems);           // refuse it before keeping it
            OutputStream o = new FileOutputStream(cacheFile(c));
            try { o.write(text.getBytes("UTF-8")); } finally { o.close(); }
        } catch (java.net.UnknownHostException x) { err = "no internet connection";
        } catch (Exception x) { err = x.getMessage() == null ? x.toString() : x.getMessage(); }
        prefs(c).edit().putLong("catalogTime", System.currentTimeMillis()).putString("catalogError", err == null ? "" : err).apply();
        return err;
    }
    /** The kept copy of the catalog (empty if there is none yet). */
    static List<Entry> cached(Context c) {
        try { return parse(new String(Packs.readAll(new FileInputStream(cacheFile(c)), MAX_CATALOG), "UTF-8"), Pack.catalogFiles, Pack.librarySystems); }
        catch (Exception e) { return new ArrayList<Entry>(); }
    }
    static Entry entry(Context c, String id) { for (Entry e : cached(c)) if (e.id.equals(id)) return e; return null; }

    /** The version of a downloaded pack, or null. */
    static String downloaded(Context c, String id) { return versionIn(new File(new File(packsDir(c), id), "pack.json"), null, c, id); }
    /** The version of a pack built into the app, or null. */
    static String builtIn(Context c, String id) { return versionIn(null, "packs/" + id + "/pack.json", c, id); }
    private static String versionIn(File f, String asset, Context c, String id) {
        if (!id.matches("[a-z0-9\\-]{1,32}")) return null;
        try {
            InputStream in = f != null ? new FileInputStream(f) : c.getAssets().open(asset);
            JSONObject j = new JSONObject(new String(Packs.readAll(in, 1 << 20), "UTF-8"));
            return id.equals(j.optString("id")) ? Packs.clip(j.optString("version", "0"), 20) : null;
        } catch (Exception e) { return null; }
    }
    /** The version that plays: the downloaded one, unless the app has a newer one built in. */
    static String installed(Context c, String id) {
        String d = downloaded(c, id), b = builtIn(c, id);
        return d == null ? b : b == null || cmp(d, b) >= 0 ? d : b;
    }
    /** True if the catalog has a newer version than the one that plays (or the pack isn't here at all). */
    static boolean newer(Context c, Entry e) { String v = installed(c, e.id); return v == null || cmp(e.version, v) > 0; }
    static boolean appTooOld(Context c, Entry e) { return e.minApp > LinkActivity.appCode(c); }

    /** Downloads and installs a catalog entry. Null if done, or why not. */
    static String download(Context c, Entry e) {
        if (appTooOld(c, e)) return "this pack needs a newer version of the app";
        byte[] zip;
        try { zip = get(e.url, MAX_ZIP + 1, Pack.agent); }
        catch (java.net.UnknownHostException x) { return "no internet connection"; }
        catch (Exception x) { return "the download failed: " + x.getMessage(); }
        return install(packsDir(c), e, zip);
    }
    /** Removes a downloaded pack (a built-in one with the same id plays again). Its settings are kept. */
    static synchronized void remove(Context c, String id) { if (id.matches("[a-z0-9\\-]{1,32}")) delete(new File(packsDir(c), id)); }

    /** A catalog pack that plays this game and can be installed, or null. */
    static Entry offer(Context c, Sys sys, Rom.Facts f) {
        for (Entry e : cached(c)) {
            if (appTooOld(c, e)) continue;
            for (int i = 0; i < e.games.length(); i++) if (Packs.plays(e.games.optJSONObject(i), sys, f)) return e;
        }
        return null;
    }

    /** For the PACKS screen: every pack in the catalog or on the device. */
    static JSONArray list(Context c) throws Exception {
        JSONArray out = new JSONArray();
        Set<String> ids = new java.util.LinkedHashSet<String>();
        List<Entry> cat = cached(c);
        for (Entry e : cat) ids.add(e.id);
        try { String[] b = c.getAssets().list("packs"); if (b != null) for (String s : b) ids.add(s); } catch (Exception ignored) { }
        File[] dl = packsDir(c).listFiles();
        if (dl != null) for (File d : dl) if (d.isDirectory()) ids.add(d.getName());
        for (String id : ids) {
            if (!id.matches("[a-z0-9\\-]{1,32}") || !Pack.packAllowed(id)) continue;
            Entry e = null;
            for (Entry x : cat) if (x.id.equals(id)) e = x;
            String d = downloaded(c, id), b = builtIn(c, id);
            if (e == null && d == null && b == null) continue;
            JSONObject o = new JSONObject().put("id", id).put("name", e != null ? e.name : nameOf(c, id, d != null))
                .put("builtIn", b == null ? "" : b).put("downloaded", d == null ? "" : d).put("playing", installed(c, id) == null ? "" : installed(c, id));
            if (e != null) {
                o.put("catalog", e.version).put("about", e.about).put("size", e.size).put("newer", newer(c, e)).put("tooOld", appTooOld(c, e));
                StringBuilder g = new StringBuilder();
                for (int i = 0; i < e.games.length(); i++) {
                    JSONObject x = e.games.getJSONObject(i);
                    if (i > 0) g.append(", ");
                    g.append(x.optString("name")).append("checklist".equals(x.optString("system")) ? " (checklist)" : "");
                }
                o.put("games", g.toString());
            }
            boolean w = e != null ? e.writes : writesOf(c, id, d != null);
            Boolean ok = Packs.writeAllowed(c, id);
            o.put("writes", w).put("writeOk", ok == null ? "ask" : ok ? "yes" : "no");
            out.put(o);
        }
        return out;
    }
    private static JSONObject packJson(Context c, String id, boolean dl) {
        try {
            InputStream in = dl ? new FileInputStream(new File(new File(packsDir(c), id), "pack.json")) : c.getAssets().open("packs/" + id + "/pack.json");
            return new JSONObject(new String(Packs.readAll(in, 1 << 20), "UTF-8"));
        } catch (Exception e) { return new JSONObject(); }
    }
    private static String nameOf(Context c, String id, boolean dl) { return Packs.clip(packJson(c, id, dl).optString("name", id), 60); }
    private static boolean writesOf(Context c, String id, boolean dl) { return packJson(c, id, dl).optBoolean("writesMemory", false); }
}

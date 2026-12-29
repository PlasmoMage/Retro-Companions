package com.plasmomage.mmxcompanion;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.DocumentsContract;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

/**
 * The one app's start screen: the games in the player's ROM folder, by system, with box art from
 * libretro-thumbnails when that is switched on, and the ROM and save folders. Picking a game copies it into the app's
 * storage, brings in its saves from the save folder (Folders.pull) and starts LinkActivity, which plays it as the
 * per-series apps do. The page is assets/library.html; a controller drives it through key() calls.
 */
public class LibraryActivity extends Activity {
    static final int PICK_ROMS = 11, PICK_SAVES = 12, PICK_BIOS = 13;
    /** File extensions per system the app has a core for. */
    static final String[][] EXTS = { { "nes", ".nes" }, { "md", ".md", ".gen", ".bin" }, { "snes", ".sfc", ".smc" }, { "gba", ".gba" }, { "nds", ".nds" },
        { "gb", ".gb", ".gbc" }, { "psx", ".chd", ".cue", ".pbp", ".m3u" }, { "n64", ".z64", ".n64", ".v64" }, { "psp", ".iso", ".cso" },
        { "gc", ".rvz", ".gcm", ".gcz", ".ciso", ".wia" }, { "wii", ".wbfs" } };   // a GameCube or Wii .iso is told from a PSP
        // one by its header, and a Wii .rvz / .wia from a GameCube one (walk, discKind)
    /** The disc files an .m3u may list (one per line, in the same folder), and the most discs in a set. */
    static final String[] DISC_EXTS = { ".chd", ".cue", ".pbp", ".iso", ".img", ".bin" };
    static final int MAX_DISCS = 8;
    static final String ART_HOST = "https://thumbnails.libretro.com/";
    static final java.util.Map<String, String> ART_DIRS = new java.util.HashMap<String, String>();
    static {
        ART_DIRS.put("nes", "Nintendo - Nintendo Entertainment System"); ART_DIRS.put("md", "Sega - Mega Drive - Genesis");
        ART_DIRS.put("snes", "Nintendo - Super Nintendo Entertainment System"); ART_DIRS.put("gba", "Nintendo - Game Boy Advance");
        ART_DIRS.put("nds", "Nintendo - Nintendo DS"); ART_DIRS.put("psx", "Sony - PlayStation");
        ART_DIRS.put("gb", "Nintendo - Game Boy"); ART_DIRS.put("gbc", "Nintendo - Game Boy Color");
        ART_DIRS.put("n64", "Nintendo - Nintendo 64");
        ART_DIRS.put("psp", "Sony - PlayStation Portable");
        ART_DIRS.put("gc", "Nintendo - GameCube"); ART_DIRS.put("wii", "Nintendo - Wii");
    }

    WebView web;
    SharedPreferences prefs;
    final Handler ui = new Handler(Looper.getMainLooper());
    boolean moving;

    /** One ROM in the folder. */
    static final class Game {
        String file, sys, uri, dir = ""; long size, mod;
        /** A multi-disc set (PS1): the disc files in order, in the folder dir. null for one disc. file is then "Name.m3u":
         *  the folder's own .m3u, or one made for loose "Name (Disc 1)", "Name (Disc 2)" files. */
        List<String> discs;
        String title() { int d = file.lastIndexOf('.'); return d > 0 ? file.substring(0, d) : file; }
    }
    final List<Game> games = new ArrayList<Game>();
    volatile boolean scanning;
    volatile String busy = "", msg = "";
    volatile int version = 1;
    void changed() { version++; }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (LinkActivity.reopenOnMainDisplay(this, LibraryActivity.class)) { moving = true; return; }
        Pack.load(this);
        prefs = Folders.prefs(this);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(0xFF111827);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);          // box art from the app's cache folder
        s.setTextZoom(100);
        s.setSupportZoom(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setWebViewClient(new WebViewClient());
        web.addJavascriptInterface(new Bridge(), "Lib");
        setContentView(web);
        LinkActivity.immersive(getWindow().getDecorView());
        loadCache();
        web.loadUrl("file:///android_asset/library.html");
        rescan();
        if (Catalog.auto(this) && System.currentTimeMillis() - Catalog.checked(this) > Catalog.DAY) checkPacks(false);
    }

    // ---------------------------------------------------------------- companion packs from the catalog (Catalog)
    volatile boolean packWork;
    /** Reads the catalog again, in the background. quiet: no busy screen (the daily look). */
    void checkPacks(final boolean loud) {
        if (packWork) return;
        packWork = true;
        if (loud) { busy = "Looking for companion packs..."; changed(); }
        new Thread(new Runnable() { public void run() {
            String err = Catalog.refresh(LibraryActivity.this);
            packWork = false;
            if (loud) { busy = ""; if (err != null) msg = "Could not read the pack catalog: " + err + "."; }
            changed();
        } }, "catalog").start();
    }
    void installPack(final String id) {
        final Catalog.Entry e = Catalog.entry(this, id);
        if (e == null || packWork) return;
        packWork = true;
        busy = "Downloading " + e.name + " " + e.version + "..."; changed();
        new Thread(new Runnable() { public void run() {
            String err = Catalog.download(LibraryActivity.this, e);
            packWork = false; busy = "";
            msg = err == null ? e.name + " " + e.version + " is installed. It opens by itself with its games." : e.name + " was not installed: " + err + ".";
            changed();
        } }, "pack").start();
    }
    /** The PACKS screen's update count: catalog packs newer than the ones here. */
    int packUpdates() {
        int n = 0;
        for (Catalog.Entry e : Catalog.cached(this)) if (Catalog.installed(this, e.id) != null && Catalog.newer(this, e) && !Catalog.appTooOld(this, e)) n++;
        return n;
    }
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f && !moving) LinkActivity.immersive(getWindow().getDecorView()); }
    @Override protected void onResume() { super.onResume(); if (!moving) { busy = ""; changed(); } }

    // ---------------------------------------------------------------- the ROM folder
    File cacheFile() { return new File(getFilesDir(), "library.json"); }
    void loadCache() {
        try {
            InputStream in = new FileInputStream(cacheFile());
            java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
            Folders.copy(in, o);
            JSONArray a = new JSONArray(o.toString("UTF-8"));
            synchronized (games) {
                games.clear();
                for (int i = 0; i < a.length(); i++) {
                    JSONObject j = a.getJSONObject(i); Game g = new Game();
                    g.file = j.getString("f"); g.sys = j.getString("s"); g.uri = j.getString("u"); g.size = j.optLong("z"); g.mod = j.optLong("m"); g.dir = j.optString("d");
                    JSONArray ds = j.optJSONArray("ds");
                    if (ds != null) { g.discs = new ArrayList<String>(); for (int k = 0; k < ds.length(); k++) g.discs.add(ds.getString(k)); }
                    games.add(g);
                }
            }
        } catch (Exception ignored) { }
    }
    void saveCache() {
        try {
            JSONArray a = new JSONArray();
            synchronized (games) {
                for (Game g : games) {
                    JSONObject j = new JSONObject().put("f", g.file).put("s", g.sys).put("u", g.uri).put("z", g.size).put("m", g.mod).put("d", g.dir);
                    if (g.discs != null) j.put("ds", new JSONArray(g.discs));
                    a.put(j);
                }
            }
            OutputStream o = new FileOutputStream(cacheFile());
            o.write(a.toString().getBytes("UTF-8")); o.close();
        } catch (Exception ignored) { }
    }

    static String sysOf(String file) {
        String f = file.toLowerCase(java.util.Locale.ROOT);
        for (String[] e : EXTS) for (int i = 1; i < e.length; i++) if (f.endsWith(e[i])) return e[0];
        return null;
    }
    /** "gc" or "wii" for the disc image at u, by its disc header's magic word (C2339F3D at 1C: GameCube; 5D1C9EA3 at 18:
     *  Wii), found where the file keeps it (Rom.gcDisc: at 0, 0x58 in an .rvz / .wia, 0x200 in a .wbfs, 0x8000 in a .ciso);
     *  null if it is neither (a PSP .iso) or a .gcz (always taken as a GameCube disc). */
    String discKind(Uri u) {
        try (InputStream in = getContentResolver().openInputStream(u)) {
            byte[] h = new byte[0x8080]; int n = 0, r;
            while (n < 0x100 && (r = in.read(h, n, 0x100 - n)) > 0) n += r;
            if (n < 0x100) return null;
            int at = 0;
            if ((h[0] == 'R' || h[0] == 'W') && h[1] == (h[0] == 'R' ? 'V' : 'I') && h[2] == (h[0] == 'R' ? 'Z' : 'A') && h[3] == 1) at = 0x58;
            else if (h[0] == 'W' && h[1] == 'B' && h[2] == 'F' && h[3] == 'S') at = 0x200;
            else if (h[0] == 'C' && h[1] == 'I' && h[2] == 'S' && h[3] == 'O') at = 0x8000;
            while (n < at + 0x20 && (r = in.read(h, n, at + 0x80 - n)) > 0) n += r;
            if (n < at + 0x20) return null;
            byte[] d = java.util.Arrays.copyOfRange(h, at, at + 0x20);
            if (Rom.isWii(d)) return "wii";
            return (d[0x1C] & 0xFF) == 0xC2 && (d[0x1D] & 0xFF) == 0x33 && (d[0x1E] & 0xFF) == 0x9F && (d[0x1F] & 0xFF) == 0x3D ? "gc" : null;
        } catch (Exception e) { return null; }
    }
    boolean hasCore(String sys) { for (String s : Pack.librarySystems) if (s.equals(sys)) return true; return false; }

    /** Lists the ROM folder again, in the background: every file with a known extension, up to four folders deep
     *  (cheats/ and hidden folders left out). */
    void rescan() {
        final Uri tree = Folders.tree(this, Folders.ROM_TREE);
        if (tree == null || scanning) return;
        scanning = true; changed();
        new Thread(new Runnable() { public void run() {
            List<Game> found = new ArrayList<Game>();
            boolean ok = walk(tree, Folders.rootId(tree), 0, found);
            Collections.sort(found, new Comparator<Game>() { public int compare(Game a, Game b) { return a.file.compareToIgnoreCase(b.file); } });
            if (ok) {
                synchronized (games) { games.clear(); games.addAll(found); }
                saveCache();
                msg = "";
            } else msg = "The ROM folder can't be read. Choose it again in SETTINGS.";
            scanning = false; changed();
            fetchArt();
        } }, "scan").start();
    }
    boolean walk(Uri tree, String dir, int depth, List<Game> out) {
        List<Folders.Doc> l = Folders.list(this, tree, dir);
        if (depth == 0 && l.isEmpty()) {          // empty, or unreadable: tell them apart by asking for the folder itself
            try { getContentResolver().query(DocumentsContract.buildDocumentUriUsingTree(tree, dir), null, null, null, null).close(); }
            catch (Exception e) { return false; }
        }
        java.util.Set<String> names = new java.util.HashSet<String>();
        boolean cues = false;
        for (Folders.Doc d : l) { String n = d.name.toLowerCase(java.util.Locale.ROOT); names.add(n); cues |= n.endsWith(".cue"); }
        List<Game> here = new ArrayList<Game>();
        for (Folders.Doc d : l) {
            if (out.size() + here.size() >= 5000) break;
            if (d.dir()) {
                if (depth < 4 && !d.name.startsWith(".") && !d.name.equalsIgnoreCase("cheats")) walk(tree, d.id, depth + 1, out);
                continue;
            }
            String sys = sysOf(d.name);
            if ("psp".equals(sys) || "gc".equals(sys)) {                       // .iso: a PSP UMD, or a GameCube or Wii disc;
                String k = hasCore("gc") || hasCore("wii") ? discKind(d.uri) : null; // .rvz / .wia: a GameCube or Wii disc
                if (k != null) sys = k;
            }
            if (sys == null || !hasCore(sys)) continue;
            if (d.name.toLowerCase(java.util.Locale.ROOT).endsWith(".bin")) {    // .bin is also a CD image's track: leave out Game.bin
                // next to Game.cue, and Game (Track 2).bin in a folder that has a .cue
                String base = d.name.substring(0, d.name.length() - 4).toLowerCase(java.util.Locale.ROOT);
                if (d.size > Sys.of(sys).maxRom || names.contains(base + ".cue") || cues && base.matches(".*\\(track \\d+\\)")) continue;
            }
            Game g = new Game(); g.file = d.name; g.sys = sys; g.uri = d.uri.toString(); g.size = d.size; g.mod = d.modified; g.dir = dir;
            if (g.file.toLowerCase(java.util.Locale.ROOT).endsWith(".m3u")) {
                try { g.discs = m3uFiles(new String(Packs.readAll(getContentResolver().openInputStream(d.uri), 16 << 10), "UTF-8")); }
                catch (Exception e) { continue; }
                if (g.discs.isEmpty()) continue;
            }
            here.add(g);
        }
        out.addAll(discSets(here, l));
        return true;
    }

    /** The disc files an .m3u names, one per line (# lines are comments): plain names in the same folder, disc files only. */
    static List<String> m3uFiles(String m3u) {
        List<String> out = new ArrayList<String>();
        for (String line : m3u.split("\r?\n|\r")) {
            String t = line.trim();
            if (t.startsWith("\uFEFF")) t = t.substring(1).trim();
            if (t.isEmpty() || t.startsWith("#") || t.contains("/") || t.contains("\\") || t.startsWith(".") || t.length() > 200) continue;
            boolean disc = false;
            for (String x : DISC_EXTS) disc |= t.toLowerCase(java.util.Locale.ROOT).endsWith(x);
            if (disc && !out.contains(t) && out.size() < MAX_DISCS) out.add(t);
        }
        return out;
    }
    static final java.util.regex.Pattern DISC_N = java.util.regex.Pattern.compile("(?i)^(.*?)\\s*\\(Disc (\\d)(?: of \\d)?\\)(.*)\\.(chd|cue|pbp)$");
    /** One folder's games, with multi-disc sets put together: discs an .m3u lists are left out (the .m3u stands for them),
     *  and loose "Name (Disc 1).chd", "Name (Disc 2).chd" files become one game, "Name.m3u", so they share a memory card. */
    static List<Game> discSets(List<Game> here, List<Folders.Doc> folder) {
        java.util.Set<String> listed = new java.util.HashSet<String>();
        java.util.Map<String, Folders.Doc> docs = new java.util.HashMap<String, Folders.Doc>();
        for (Folders.Doc d : folder) if (!d.dir()) docs.put(d.name.toLowerCase(java.util.Locale.ROOT), d);
        for (Game g : here) if (g.discs != null) {
            long size = 0, mod = g.mod;
            for (String n : g.discs) {
                listed.add(n.toLowerCase(java.util.Locale.ROOT));
                Folders.Doc d = docs.get(n.toLowerCase(java.util.Locale.ROOT));
                if (d != null) { size += d.size; mod = Math.max(mod, d.modified); }
            }
            g.size = size; g.mod = mod;                    // a disc that changes makes the set copy again
        }
        java.util.Map<String, java.util.TreeMap<Integer, Game>> sets = new java.util.LinkedHashMap<String, java.util.TreeMap<Integer, Game>>();
        List<Game> out = new ArrayList<Game>();
        for (Game g : here) {
            if (listed.contains(g.file.toLowerCase(java.util.Locale.ROOT))) continue;
            java.util.regex.Matcher m = "psx".equals(g.sys) && g.discs == null ? DISC_N.matcher(g.file) : null;
            if (m != null && m.matches()) {
                String key = (m.group(1) + m.group(3)).trim().toLowerCase(java.util.Locale.ROOT);
                java.util.TreeMap<Integer, Game> set = sets.get(key);
                if (set == null) sets.put(key, set = new java.util.TreeMap<Integer, Game>());
                if (!set.containsKey(Integer.parseInt(m.group(2)))) { set.put(Integer.parseInt(m.group(2)), g); continue; }
            }
            out.add(g);
        }
        for (java.util.TreeMap<Integer, Game> set : sets.values()) {
            Game first = set.firstEntry().getValue();
            if (set.size() < 2 || set.size() > MAX_DISCS) { out.addAll(set.values()); continue; }
            java.util.regex.Matcher m = DISC_N.matcher(first.file); m.matches();
            Game g = new Game(); g.sys = first.sys; g.uri = first.uri; g.dir = first.dir; g.discs = new ArrayList<String>();
            g.file = (m.group(1) + m.group(3)).trim() + ".m3u";
            for (Game d : set.values()) { g.discs.add(d.file); g.size += d.size; g.mod = Math.max(g.mod, d.mod); }
            out.add(g);
        }
        return out;
    }

    // ---------------------------------------------------------------- box art (libretro-thumbnails, no account or key)
    boolean boxArt() { return prefs.getBoolean("boxArt", true); }
    /** A Game Boy Color game: a .gbc file (the Game Boy core plays both; the library tells them apart by name only). */
    static boolean gbc(Game g) { return "gb".equals(g.sys) && g.file.toLowerCase(java.util.Locale.ROOT).endsWith(".gbc"); }
    static String artDir(Game g) { return ART_DIRS.get(gbc(g) ? "gbc" : g.sys); }
    File artFile(Game g) { return new File(new File(new File(getCacheDir(), "art"), g.sys), Folders.gameName(g.file) + ".png"); }
    /** libretro-thumbnails names a picture after the game's No-Intro name, with &*&#47;:`<>?\|" made _. */
    static String artName(String title) { return title.replaceAll("[&*/:`<>?\\\\|\"]", "_"); }
    volatile boolean fetching;
    void fetchArt() {
        if (!boxArt() || fetching) return;
        fetching = true;
        new Thread(new Runnable() { public void run() {
            try {
                List<Game> l; synchronized (games) { l = new ArrayList<Game>(games); }
                for (Game g : l) {
                    if (!boxArt()) break;
                    File f = artFile(g), miss = new File(f.getPath() + ".miss");
                    if (f.exists() || miss.exists() || artDir(g) == null) continue;
                    f.getParentFile().mkdirs();
                    String url = ART_HOST + Uri.encode(artDir(g)) + "/Named_Boxarts/" + Uri.encode(artName(g.title())) + ".png";
                    int st = download(url, f);
                    if (st == 404) miss.createNewFile();
                    else if (st < 0) break;              // offline: try again next time
                    if (st == 200) changed();
                }
            } catch (Exception ignored) { }
            fetching = false;
        } }, "art").start();
    }
    /** The HTTP status (200 when saved), or -1 if the server can't be reached. */
    int download(String url, File to) {
        java.net.HttpURLConnection c = null;
        try {
            c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
            c.setConnectTimeout(10000); c.setReadTimeout(15000);
            c.setRequestProperty("User-Agent", Pack.agent);
            int st = c.getResponseCode();
            if (st != 200) return st;
            File tmp = new File(to.getPath() + ".part");
            InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(tmp);
            byte[] b = new byte[1 << 15]; long n = 0;
            try { for (int r; (r = in.read(b)) > 0; ) { out.write(b, 0, r); if ((n += r) > (4 << 20)) throw new java.io.IOException("too big"); } }
            finally { in.close(); out.close(); }
            return tmp.renameTo(to) ? 200 : -1;
        } catch (Exception e) { return -1; }
        finally { if (c != null) c.disconnect(); }
    }

    // ---------------------------------------------------------------- playing a game
    List<String> recent() {
        List<String> r = new ArrayList<String>();
        try { JSONArray a = new JSONArray(prefs.getString("recent", "[]")); for (int i = 0; i < a.length(); i++) r.add(a.getString(i)); }
        catch (Exception ignored) { }
        return r;
    }
    void addRecent(String uri) {
        List<String> r = recent(); r.remove(uri); r.add(0, uri);
        while (r.size() > 8) r.remove(r.size() - 1);
        prefs.edit().putString("recent", new JSONArray(r).toString()).apply();
    }

    /** Copies the ROM into files/play (the only one kept there; the same file as last time is not copied again), brings in
     *  its saves, then starts the game. */
    void play(final Game g) {
        if (!busy.isEmpty()) return;
        busy = "Loading " + g.title() + "..."; msg = ""; changed();
        new Thread(new Runnable() { public void run() {
            String err = null;
            Sys sys = Sys.of(g.sys);
            String name = Folders.gameName(g.file);
            File dir = new File(getFilesDir(), "play"); dir.mkdirs();
            File rom = new File(dir, name + (sys.disc() ? extOf(g.file) : sys.ext)), tmp = new File(dir, "rom.part"), meta = new File(dir, "rom.json");
            Rom.Facts facts = kept(meta, rom, g);
            if (facts == null && sys == Sys.PSX) {
                String[] got = copyDisc(g, dir, rom);
                err = got[0];
                if (err == null) { facts = new Rom.Facts(); keep(meta, rom, g, facts); }
            } else if (facts == null) try {
                byte[] head = new byte[Rom.HEAD];
                long drop = sys == Sys.SNES && g.size % 1024 == 512 ? 512 : 0;     // a SNES copier header is dropped
                long[] got = copy(getContentResolver().openInputStream(Uri.parse(g.uri)), tmp, drop, sys == Sys.NES ? 16 : 0, head, sys.maxRom, g);
                if (sys == Sys.SNES && drop == 0 && got[1] % 1024 == 512) {    // the folder didn't say its size: drop it now
                    File t2 = new File(dir, "rom.part2");
                    got = copy(new java.io.FileInputStream(tmp), t2, 512, 0, head, sys.maxRom, null);
                    tmp.delete(); t2.renameTo(tmp);
                }
                int hn = (int) Math.min(head.length, got[2]);
                if (sys == Sys.NES && !Rom.isNes(head, hn)) err = g.file + " is not an NES ROM (no iNES header).";
                if (sys == Sys.MD && !Rom.isMd(head, hn)) err = g.file + " is not a Genesis ROM (no SEGA header; an interleaved .smd dump needs converting to .md first).";
                if (sys == Sys.SNES && got[2] < 0x8000) err = g.file + " is too small to be a SNES ROM.";
                if (sys == Sys.GBA && !Rom.isGba(head, hn)) err = g.file + " is not a GBA ROM (no cartridge header).";
                if (sys == Sys.NDS && !Rom.isNds(head, hn)) err = g.file + " is not a DS ROM (no cartridge header).";
                if (sys == Sys.GB && !Rom.isGb(head, hn)) err = g.file + " is not a Game Boy ROM (no cartridge header).";
                if (sys == Sys.N64 && !Rom.isN64(head, hn)) err = g.file + " is not an N64 ROM (no cartridge header).";
                facts = Rom.facts(sys, head, hn, got[0]);
                if (sys.dolphin() && err == null) {                               // the game ID and revision, from the disc header
                    byte[] h = Rom.gcDisc(tmp);
                    if (h == null || Rom.isWii(h) != (sys == Sys.WII)) err = g.file + " is not a " + sys.label + " disc" + (h == null ? " (no disc header)" : "") + ". The app plays GameCube discs (.iso, .gcm, .rvz, .gcz, .ciso) and Wii discs (.wbfs, .iso, .rvz, .wia).";
                    else Rom.gcFacts(h, facts);
                }
                if (sys == Sys.PSP && err == null) {                              // the game ID, from PARAM.SFO inside the image
                    facts.serial = Rom.pspSerial(tmp);
                    if (facts.serial.isEmpty()) err = g.file + " is not a PSP game (no PSP_GAME/PARAM.SFO in it).";
                }
            } catch (Exception e) { err = "Could not read " + g.file + (e.getMessage() != null && e.getMessage().equals("too big") ? ": it is too big for a " + sys.label + " ROM." : ". Is the ROM folder still there?"); }
            if (err == null && tmp.exists() && sys != Sys.PSX) {
                File[] old = dir.listFiles();
                if (old != null) for (File f : old) if (!f.equals(tmp)) f.delete();
                if (!tmp.renameTo(rom)) err = "Could not copy " + g.file + ".";
                else keep(meta, rom, g, facts);
            }
            tmp.delete();
            if (err != null) { busy = ""; msg = err; changed(); return; }
            busy = "Getting saves..."; changed();
            // saves a retired per-series app exported for this game (its pack id and number, "mmx-1"): Folders.adopt
            Packs.Info pk = null;
            try { pk = Packs.find(LibraryActivity.this, sys, facts); } catch (Exception ignored) { }
            Folders.pull(LibraryActivity.this, name, pk == null ? null : pk.id + "-" + pk.game);
            addRecent(g.uri);
            final Intent i = new Intent(LibraryActivity.this, LinkActivity.class)
                .putExtra(LinkActivity.EXTRA_ROM, rom.getAbsolutePath()).putExtra(LinkActivity.EXTRA_NAME, name)
                .putExtra(LinkActivity.EXTRA_FILE, g.file).putExtra(LinkActivity.EXTRA_SYSTEM, g.sys)
                .putExtra(LinkActivity.EXTRA_FACTS, facts.json().toString());
            ui.post(new Runnable() { public void run() { startActivity(i); } });
        } }, "play").start();
    }
    /** Checklist games (Packs.checklists), as last shown: the page opens them by their place in this list. */
    volatile JSONArray lists = new JSONArray();
    /** Opens a checklist game: its pack's pages with no game running (LinkActivity, EXTRA_CHECKLIST). */
    void openList(int i) {
        if (!busy.isEmpty()) return;
        JSONObject o = lists.optJSONObject(i);
        if (o == null) return;
        msg = "";
        startActivity(new Intent(this, LinkActivity.class).putExtra(LinkActivity.EXTRA_CHECKLIST, o.optString("pack"))
            .putExtra(LinkActivity.EXTRA_GAME, o.optInt("game")).putExtra(LinkActivity.EXTRA_FILE, o.optString("name"))
            .putExtra(LinkActivity.EXTRA_SYSTEM, o.optString("label")));
    }
    static String extOf(String file) { int d = file.lastIndexOf('.'); return d > 0 ? file.substring(d).toLowerCase(java.util.Locale.ROOT) : ""; }

    /** A PS1 disc: a .chd or .pbp is one file; a .cue names its track files (FILE "Game (Track 1).bin" BINARY), which must
     *  be in the same folder. All are copied into files/play/new, checked, and only then replace what was in files/play.
     *  The .cue keeps the track names it gives, so the core finds them. Returns { error or null }. */
    String[] copyDisc(Game g, File dir, File rom) {
        File stage = new File(dir, "new");
        Catalog.delete(stage); stage.mkdirs();
        try {
            java.util.List<String[]> files = new java.util.ArrayList<String[]>();     // { name in play/, uri, size }
            Uri tree = Folders.tree(this, Folders.ROM_TREE);
            java.util.List<Folders.Doc> here = tree == null ? new java.util.ArrayList<Folders.Doc>() : Folders.list(this, tree, g.dir);
            java.util.List<String> discs = new java.util.ArrayList<String>();     // the files the core opens: one, or each disc of a set
            if (g.discs != null) {
                if (g.discs.isEmpty() || g.discs.size() > MAX_DISCS) return new String[] { g.file + " lists no discs, or too many." };
                StringBuilder m3u = new StringBuilder();
                for (String n : g.discs) {
                    Folders.Doc d = find(here, n);
                    if (d == null) return new String[] { n + " (a disc of " + g.title() + ") is not in the same folder." };
                    files.add(new String[] { d.name, d.uri.toString(), Long.toString(d.size) });
                    discs.add(d.name); m3u.append(d.name).append('\n');
                }
                OutputStream o = new FileOutputStream(new File(stage, rom.getName()));   // the app's own .m3u: plain names only
                try { o.write(m3u.toString().getBytes("UTF-8")); } finally { o.close(); }
            } else {
                files.add(new String[] { rom.getName(), g.uri, Long.toString(g.size) });
                discs.add(rom.getName());
            }
            int n0 = files.size();
            for (int i = 0; i < n0; i++) {
                String[] f = files.get(i);
                if (!extOf(f[0]).equals(".cue")) continue;
                byte[] cue = Packs.readAll(getContentResolver().openInputStream(Uri.parse(f[1])), 64 << 10);
                java.util.List<String> tracks = cueFiles(new String(cue, "ISO-8859-1"));
                if (tracks.isEmpty()) return new String[] { f[0] + " names no track files." };
                if (tracks.size() > 99) return new String[] { f[0] + " names too many track files." };
                for (String t : tracks) {
                    Folders.Doc d = find(here, t);
                    if (d == null) return new String[] { t + " (a track of " + f[0] + ") is not in the same folder." };
                    boolean have = false; for (String[] x : files) have |= x[0].equalsIgnoreCase(d.name);
                    if (!have) files.add(new String[] { t, d.uri.toString(), Long.toString(d.size) });
                }
            }
            for (String[] f : files) if (f[0].contains("/") || f[0].contains("\\") || f[0].startsWith(".") || f[0].equals("new")) return new String[] { f[0] + " has a name the app can't copy." };
            long total = 0, all = 0, cap = (long) Sys.PSX.maxRom * discs.size();
            for (String[] f : files) all += Long.parseLong(f[2]);
            if (all > cap) return new String[] { g.file + " is too big for a PS1 disc." };
            byte[] buf = new byte[1 << 16]; int shown = -1;
            for (String[] f : files) {
                InputStream in = getContentResolver().openInputStream(Uri.parse(f[1]));
                OutputStream out = new FileOutputStream(new File(stage, f[0]));
                try {
                    for (int r; (r = in.read(buf)) > 0; ) {
                        out.write(buf, 0, r); total += r;
                        if (total > cap) return new String[] { g.file + " is too big for a PS1 disc." };
                        int pct = all > 0 ? (int) (total * 100 / all) : 0;
                        if (pct != shown && pct < 100 && all > (16 << 20)) { shown = pct; busy = "Loading " + g.title() + "... " + pct + "%"; changed(); }
                    }
                } finally { in.close(); out.close(); }
            }
            for (String disc : discs) {
                byte[] h = new byte[8]; String x = extOf(disc);
                InputStream in = new java.io.FileInputStream(new File(stage, disc));
                try { int n = 0, r; while (n < 8 && (r = in.read(h, n, 8 - n)) > 0) n += r; } finally { in.close(); }
                if (x.equals(".chd") && !new String(h, "ISO-8859-1").equals("MComprHD")) return new String[] { disc + " is not a CHD disc image." };
                if (x.equals(".pbp") && !(h[0] == 0 && h[1] == 'P' && h[2] == 'B' && h[3] == 'P')) return new String[] { disc + " is not a PBP disc image." };
            }
            File[] old = dir.listFiles();
            if (old != null) for (File f : old) if (!f.equals(stage)) Catalog.delete(f);
            for (String[] f : files) if (!new File(stage, f[0]).renameTo(new File(dir, f[0]))) return new String[] { "Could not copy " + g.file + "." };
            if (g.discs != null && !new File(stage, rom.getName()).renameTo(rom)) return new String[] { "Could not copy " + g.file + "." };
            return new String[] { null };
        } catch (Exception e) {
            return new String[] { "Could not read " + g.file + ". Is the ROM folder still there?" };
        } finally { Catalog.delete(stage); }
    }
    static Folders.Doc find(java.util.List<Folders.Doc> here, String name) {
        for (Folders.Doc x : here) if (!x.dir() && x.name.equalsIgnoreCase(name)) return x;
        return null;
    }
    /** The track files a .cue sheet names: FILE "name" TYPE, or FILE name TYPE. Only plain names in the same folder. */
    static java.util.List<String> cueFiles(String cue) {
        java.util.List<String> out = new java.util.ArrayList<String>();
        for (String line : cue.split("\r?\n|\r")) {
            String t = line.trim();
            if (!t.regionMatches(true, 0, "FILE ", 0, 5)) continue;
            String rest = t.substring(5).trim(), name;
            if (rest.startsWith("\"")) { int e = rest.indexOf('"', 1); if (e < 0) continue; name = rest.substring(1, e); }
            else { int sp = rest.lastIndexOf(' '); name = sp > 0 ? rest.substring(0, sp) : rest; }
            if (name.isEmpty() || name.contains("/") || name.contains("\\") || name.startsWith(".") || name.length() > 200) continue;
            if (!out.contains(name)) out.add(name);
        }
        return out;
    }

    /** Copies in to out, leaving out its first drop bytes. Returns { the CRC32 of what was written past its first crcSkip
     *  bytes, the bytes read, the bytes written }; head gets the start of what was written. g (if not null) gets the percent
     *  shown while a big ROM copies. */
    long[] copy(InputStream in, File to, long drop, int crcSkip, byte[] head, long max, Game g) throws java.io.IOException {
        OutputStream out = new FileOutputStream(to);
        byte[] buf = new byte[1 << 16];
        java.util.zip.CRC32 c = new java.util.zip.CRC32();
        long total = 0, written = 0; int shown = -1;
        try {
            for (int r; (r = in.read(buf)) > 0; ) {
                int from = (int) Math.max(0, Math.min(r, drop - total));
                total += r;
                if (total > max) throw new java.io.IOException("too big");
                int len = r - from;
                if (written < head.length) System.arraycopy(buf, from, head, (int) written, (int) Math.min(len, head.length - written));
                int cs = (int) Math.max(0, Math.min(len, crcSkip - written));
                c.update(buf, from + cs, len - cs);
                out.write(buf, from, len);
                written += len;
                if (g != null && g.size > (16 << 20)) {
                    int pct = (int) (total * 100 / g.size);
                    if (pct != shown && pct < 100) { shown = pct; busy = "Loading " + g.title() + "... " + pct + "%"; changed(); }
                }
            }
        } finally { in.close(); out.close(); }
        return new long[] { c.getValue(), total, written };
    }
    /** The facts of the ROM in files/play if it is still the same file in the ROM folder (by its place, size and time). */
    static Rom.Facts kept(File meta, File rom, Game g) {
        try {
            if (!rom.isFile() || g.size <= 0) return null;
            JSONObject m = new JSONObject(new String(Packs.readAll(new java.io.FileInputStream(meta), 1 << 16), "UTF-8"));
            if (!g.uri.equals(m.optString("uri")) || m.optLong("size") != g.size || m.optLong("mod") != g.mod || m.optLong("len") != rom.length()) return null;
            return Rom.Facts.of(m.optString("facts"));
        } catch (Exception e) { return null; }
    }
    static void keep(File meta, File rom, Game g, Rom.Facts f) {
        try {
            OutputStream o = new FileOutputStream(meta);
            o.write(new JSONObject().put("uri", g.uri).put("size", g.size).put("mod", g.mod).put("len", rom.length())
                .put("facts", f.json().toString()).toString().getBytes("UTF-8"));
            o.close();
        } catch (Exception ignored) { }
    }

    // ---------------------------------------------------------------- folders
    void pickTree(int req) {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION
            | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION | Intent.FLAG_GRANT_PREFIX_URI_PERMISSION);
        try { startActivityForResult(i, req); } catch (Exception e) { msg = "This device has no folder picker."; changed(); }
    }
    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == PICK_BIOS) {
            if (res != RESULT_OK || data == null || data.getData() == null) return;
            final Uri u = data.getData();
            new Thread(new Runnable() { public void run() {
                String err = Bios.add(LibraryActivity.this, u);
                msg = err != null ? err : "BIOS added. PS1 games start with it from now on.";
                changed();
            } }, "bios").start();
            return;
        }
        if (res != RESULT_OK || data == null || data.getData() == null || (req != PICK_ROMS && req != PICK_SAVES)) return;
        Uri u = data.getData();
        int flags = Intent.FLAG_GRANT_READ_URI_PERMISSION | (req == PICK_SAVES ? Intent.FLAG_GRANT_WRITE_URI_PERMISSION : 0);
        try { getContentResolver().takePersistableUriPermission(u, flags); }
        catch (Exception e) { msg = "Android did not let the app keep that folder. Try another one."; changed(); return; }
        String key = req == PICK_ROMS ? Folders.ROM_TREE : Folders.SAVE_TREE;
        Uri old = Folders.tree(this, key);
        prefs.edit().putString(key, u.toString()).apply();
        release(old);
        if (req == PICK_ROMS) { synchronized (games) { games.clear(); } saveCache(); rescan(); }
        changed();
    }
    /** Gives back the permission for a folder no longer used (Android keeps a limited number). */
    void release(Uri old) {
        if (old == null) return;
        String o = old.toString();
        if (o.equals(prefs.getString(Folders.ROM_TREE, "")) || o.equals(prefs.getString(Folders.SAVE_TREE, ""))) return;
        try { getContentResolver().releasePersistableUriPermission(old, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION); }
        catch (Exception e) { try { getContentResolver().releasePersistableUriPermission(old, Intent.FLAG_GRANT_READ_URI_PERMISSION); } catch (Exception ignored) { } }
    }
    /** "primary:Games/NES" as people say it: "Games/NES", or "SD card 1234-ABCD: Games/NES". */
    static String folderLabel(Uri tree) {
        if (tree == null) return "";
        String id = Folders.rootId(tree);
        int c = id.indexOf(':');
        if (c < 0) return id;
        String vol = id.substring(0, c), path = id.substring(c + 1);
        if (path.isEmpty()) path = "(top folder)";
        return vol.equals("primary") ? path : "SD card " + vol + ": " + path;
    }

    // ---------------------------------------------------------------- controller: the page moves its own highlight
    void js(final String code) { ui.post(new Runnable() { public void run() { if (web != null) web.evaluateJavascript(code, null); } }); }
    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        if (moving) return super.dispatchKeyEvent(e);
        String k = null;
        switch (e.getKeyCode()) {
            case KeyEvent.KEYCODE_DPAD_UP: k = "up"; break;
            case KeyEvent.KEYCODE_DPAD_DOWN: k = "down"; break;
            case KeyEvent.KEYCODE_DPAD_LEFT: k = "left"; break;
            case KeyEvent.KEYCODE_DPAD_RIGHT: k = "right"; break;
            case KeyEvent.KEYCODE_BUTTON_A: case KeyEvent.KEYCODE_ENTER: case KeyEvent.KEYCODE_DPAD_CENTER: k = "a"; break;
            case KeyEvent.KEYCODE_BUTTON_B: k = "b"; break;
            case KeyEvent.KEYCODE_BUTTON_START: case KeyEvent.KEYCODE_BUTTON_Y: k = "menu"; break;
            case KeyEvent.KEYCODE_BUTTON_L1: k = "pageup"; break;
            case KeyEvent.KEYCODE_BUTTON_R1: k = "pagedown"; break;
            case KeyEvent.KEYCODE_BACK:
                if (e.getAction() == KeyEvent.ACTION_UP) js("LIB.key('back')");
                return true;
            default: return super.dispatchKeyEvent(e);
        }
        if (e.getAction() == KeyEvent.ACTION_DOWN) js("LIB.key('" + k + "')");
        return true;
    }
    /** Back on the library itself: closes the settings, or leaves the app. */
    void back() { moveTaskToBack(true); }
    int stickDir;
    @Override public boolean dispatchGenericMotionEvent(MotionEvent e) {
        if (moving || (e.getSource() & InputDevice.SOURCE_JOYSTICK) != InputDevice.SOURCE_JOYSTICK || e.getAction() != MotionEvent.ACTION_MOVE)
            return super.dispatchGenericMotionEvent(e);
        float x = e.getAxisValue(MotionEvent.AXIS_HAT_X), y = e.getAxisValue(MotionEvent.AXIS_HAT_Y);
        float sx = e.getAxisValue(MotionEvent.AXIS_X), sy = e.getAxisValue(MotionEvent.AXIS_Y);
        if (Math.abs(sx) > Math.abs(x)) x = sx;
        if (Math.abs(sy) > Math.abs(y)) y = sy;
        int d = x < -0.5f ? 1 : x > 0.5f ? 2 : y < -0.5f ? 3 : y > 0.5f ? 4 : 0;
        if (d != stickDir && d != 0) js("LIB.key('" + new String[] { "", "left", "right", "up", "down" }[d] + "')");
        stickDir = d;
        return true;
    }

    /** window.Lib for library.html. */
    final class Bridge {
        /** The whole screen as JSON, or "" if nothing changed since version v. */
        @JavascriptInterface public String state(int v) {
            if (v == version) return "";
            try {
                JSONObject o = new JSONObject();
                o.put("v", version).put("name", Pack.name).put("tagline", Pack.tagline).put("version", LinkActivity.appVersion(LibraryActivity.this))
                 .put("franchise", Pack.onlyPacks != null);
                JSONArray sy = new JSONArray();                       // what the app plays: [{"label": "NES", "exts": ".nes"}]
                for (String[] e : EXTS) if (hasCore(e[0])) {
                    StringBuilder x = new StringBuilder();
                    for (int k = 1; k < e.length; k++) x.append(k > 1 ? ", " : "").append(e[k]);
                    sy.put(new JSONObject().put("sys", e[0]).put("label", Sys.of(e[0]).label).put("exts", x.toString()));
                }
                o.put("systems", sy);
                Uri rt = Folders.tree(LibraryActivity.this, Folders.ROM_TREE), st = Folders.tree(LibraryActivity.this, Folders.SAVE_TREE);
                o.put("romFolder", folderLabel(rt)).put("saveFolder", folderLabel(st)).put("boxArt", boxArt())
                 .put("bios", hasCore("psx") ? Bios.list(LibraryActivity.this) : null)
                 .put("scanning", scanning).put("busy", busy).put("msg", msg).put("packUpdates", packUpdates());
                JSONArray l = new JSONArray();
                List<String> rec = recent();
                synchronized (games) {
                    for (int i = 0; i < games.size(); i++) {
                        Game g = games.get(i); File art = artFile(g);
                        l.put(new JSONObject().put("i", i).put("t", g.title()).put("s", g.sys).put("label", gbc(g) ? "GBC" : Sys.of(g.sys).label)
                            .put("art", art.exists() ? "file://" + art.getAbsolutePath() : "").put("r", rec.indexOf(g.uri)));
                    }
                }
                o.put("games", l);
                lists = Packs.checklists(LibraryActivity.this);
                o.put("lists", lists);
                return o.toString();
            } catch (Exception e) { return ""; }
        }
        @JavascriptInterface public void play(final int i) {
            ui.post(new Runnable() { public void run() {
                Game g; synchronized (games) { g = i >= 0 && i < games.size() ? games.get(i) : null; }
                if (g != null) LibraryActivity.this.play(g);
            } });
        }
        @JavascriptInterface public void openList(final int i) { ui.post(new Runnable() { public void run() { LibraryActivity.this.openList(i); } }); }
        @JavascriptInterface public void pickRoms() { ui.post(new Runnable() { public void run() { pickTree(PICK_ROMS); } }); }
        @JavascriptInterface public void pickBios() { ui.post(new Runnable() { public void run() {
            Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
            try { startActivityForResult(i, PICK_BIOS); } catch (Exception e) { msg = "No file picker on this device."; changed(); }
        } }); }
        @JavascriptInterface public void removeBios(String code) { Bios.remove(LibraryActivity.this, code); changed(); }
        @JavascriptInterface public void pickSaves() { ui.post(new Runnable() { public void run() { pickTree(PICK_SAVES); } }); }
        /** No save folder: saves stay in the app's own storage. */
        @JavascriptInterface public void appSaves() {
            Uri old = Folders.tree(LibraryActivity.this, Folders.SAVE_TREE);
            prefs.edit().remove(Folders.SAVE_TREE).apply(); release(old); changed();
        }
        @JavascriptInterface public void rescan() {
            File[] sub = new File(getCacheDir(), "art").listFiles();      // pictures that were missing may have been added since
            if (sub != null) for (File d : sub) { File[] fs = d.listFiles(); if (fs != null) for (File f : fs) if (f.getName().endsWith(".miss")) f.delete(); }
            ui.post(new Runnable() { public void run() { LibraryActivity.this.rescan(); } });
        }
        /** The theme (Themes): the same choice as the companion page's. */
        @JavascriptInterface public String theme() { return Themes.get(LibraryActivity.this); }
        @JavascriptInterface public String themes() { return Themes.list(); }
        @JavascriptInterface public void setTheme(String t) { Themes.set(LibraryActivity.this, t); }
        @JavascriptInterface public void setBoxArt(boolean on) { prefs.edit().putBoolean("boxArt", on).apply(); changed(); if (on) fetchArt(); }
        @JavascriptInterface public void back() { ui.post(new Runnable() { public void run() { LibraryActivity.this.back(); } }); }
        @JavascriptInterface public void clearMsg() { msg = ""; changed(); }
        /** The PACKS screen: {"auto", "checked" (ms, 0 never), "error", "list": [Catalog.list]}. */
        @JavascriptInterface public String packs() {
            try {
                return new JSONObject().put("auto", Catalog.auto(LibraryActivity.this)).put("checked", Catalog.checked(LibraryActivity.this))
                    .put("error", Catalog.lastError(LibraryActivity.this)).put("list", Catalog.list(LibraryActivity.this)).toString();
            } catch (Exception e) { return "{}"; }
        }
        @JavascriptInterface public void checkPacks() { LibraryActivity.this.checkPacks(true); }
        @JavascriptInterface public void installPack(String id) { LibraryActivity.this.installPack(id); }
        @JavascriptInterface public void removePack(String id) { Catalog.remove(LibraryActivity.this, id); changed(); }
        @JavascriptInterface public void setPackAuto(boolean on) { prefs.edit().putBoolean("catalogAuto", on).apply(); changed(); }
        @JavascriptInterface public void setPackWrites(String id, boolean on) {
            if (id.matches("[a-z0-9\\-]{1,32}")) { Packs.setWriteAllowed(LibraryActivity.this, id, on); changed(); }
        }
    }
}

package com.plasmomage.mmxcompanion;

import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * The one app's cheat codes, kept per game (by its save name) in the app's settings: [{"d": what it does, "c": code,
 * "on": switched on}]. The switched-on codes go to the core as they are (Native.setCheats; see native/l2core.c), and once
 * one is used achievements stay off until the game is started again (Emu). Codes joined with + are one cheat.
 */
final class Cheats {
    private Cheats() { }

    static String key(String game) { return "cheatList:" + game; }
    static JSONArray list(SharedPreferences p, String game) {
        try { return new JSONArray(p.getString(key(game), "[]")); } catch (Exception e) { return new JSONArray(); }
    }
    private static void put(SharedPreferences p, String game, JSONArray a) { p.edit().putString(key(game), a.toString()).apply(); }

    static void add(SharedPreferences p, String game, String desc, String code) {
        JSONArray a = list(p, game);
        if (a.length() >= 200) return;
        try { a.put(new JSONObject().put("d", desc.length() > 120 ? desc.substring(0, 120) : desc).put("c", code).put("on", true)); }
        catch (Exception ignored) { }
        put(p, game, a);
    }
    static void setOn(SharedPreferences p, String game, int i, boolean on) {
        JSONArray a = list(p, game);
        JSONObject o = a.optJSONObject(i);
        if (o == null) return;
        try { o.put("on", on); } catch (Exception ignored) { }
        put(p, game, a);
    }
    static void remove(SharedPreferences p, String game, int i) {
        JSONArray a = list(p, game), b = new JSONArray();
        for (int k = 0; k < a.length(); k++) if (k != i) b.put(a.opt(k));
        put(p, game, b);
    }
    /** The switched-on codes, typed and from the cheat file, space separated, as Native.setCheats takes them. */
    static String active(SharedPreferences p, String game) {
        JSONArray a = list(p, game);
        StringBuilder b = new StringBuilder();
        JSONObject f = file(p, game);
        JSONArray fl = f == null ? null : f.optJSONArray("list");
        java.util.Set<String> on = fileOn(p, game);
        if (fl != null) for (int i = 0; i < fl.length(); i++) {
            JSONObject o = fl.optJSONObject(i);
            if (o == null || !o.optBoolean("ok") || !on.contains(id(o))) continue;
            if (b.length() > 0) b.append(' ');
            b.append(o.optString("c"));
        }
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.optJSONObject(i);
            if (o == null || !o.optBoolean("on")) continue;
            String c = clean(o.optString("c"));
            if (c.isEmpty()) continue;
            if (b.length() > 0) b.append(' ');
            b.append(c);
        }
        return b.toString();
    }

    /** Upper case, with spaces, commas and line breaks between parts made +. */
    static String clean(String code) {
        String c = code.trim().toUpperCase(java.util.Locale.ROOT).replaceAll("[\\s,;]+", "+").replaceAll("\\++", "+");
        if (c.startsWith("+")) c = c.substring(1);
        if (c.endsWith("+")) c = c.substring(0, c.length() - 1);
        return c.length() > 1200 ? "" : c;
    }

    /** What the NES core (FCEUmm) reads: Game Genie (6 or 8 letters), raw AAAA:VV and AAAA?CC:VV, and Pro Action Replay (8 hex digits). */
    static final String NES = "[APZLGITYEOXUKSVN]{6}|[APZLGITYEOXUKSVN]{8}|[0-9A-F]{4}:[0-9A-F]{2}|[0-9A-F]{4}\\?[0-9A-F]{2}:[0-9A-F]{2}|[0-9A-F]{8}";
    /** What the Genesis core (clownmdemu) reads: Game Genie (ABCD-EFGH, with the hyphen) and Pro Action Replay
     *  (AAAAAA:VV or AAAAAA:VVVV, 68000 addresses: FF0010:09 writes work RAM, a ROM address patches the ROM). */
    static final String MD = "[A-HJ-NPR-TV-Z0-9]{4}-[A-HJ-NPR-TV-Z0-9]{4}|[0-9A-F]{6}:[0-9A-F]{2}|[0-9A-F]{6}:[0-9A-F]{4}";
    /** What the SNES core (bsnes) reads: Game Genie (ABCD-EFGH, with the hyphen) and Pro Action Replay (AAAAAAVV; work RAM,
     *  7E0000 - 7FFFFF, is written every frame by the frontend, the rest patches the ROM). AAAAAA:VV is made AAAAAAVV. */
    static final String SNES = "[0-9A-F]{4}-[0-9A-F]{4}|[0-9A-F]{8}";
    /** PS1 (PCSX ReARMed) GameShark codes are lines of an address and a 16-bit value, "800F0010 1234", and go to the core
     *  whole too. GBA (mGBA) and DS (melonDS) codes are lines of two words: GameShark / Action Replay "XXXXXXXX YYYYYYYY" and, on
     *  the GBA, CodeBreaker "XXXXXXXX YYYY". A cheat goes to those cores whole, so it must be all such lines. */
    static final int MAX_DS_WORDS = 128, MAX_WHOLE = 1160;
    /** What the Game Boy core (SameBoy) reads: GameShark (01VVLLHH: bank 01 is any bank, value, address low byte then high;
     *  it shows the value whenever the game reads that address) and Game Genie (ABC-DEF or ABC-DEF-GHI, a ROM patch). */
    static final String GB = "[0-9A-F]{8}|[0-9A-F]{3}-[0-9A-F]{3}|[0-9A-F]{3}-[0-9A-F]{3}-[0-9A-F]{3}";
    /** A code as the file or the player wrote it, made ready for the core: cleaned; for the NES, Game Genie codes
     *  written with a hyphen (AAEA-ULPA) joined up; for the Genesis, ones written without it (ABCDEFGH) given one. */
    static String normalize(Sys s, String code) {
        String c = clean(code);
        if (s == Sys.MD && !c.isEmpty()) {
            StringBuilder b = new StringBuilder();
            for (String part : c.split("\\+")) {
                if (b.length() > 0) b.append('+');
                b.append(part.matches("[A-HJ-NPR-TV-Z0-9]{8}") ? part.substring(0, 4) + "-" + part.substring(4) : part);
            }
            return b.toString();
        }
        if (s == Sys.GB && !c.isEmpty()) {                      // Game Genie codes written without hyphens get them
            StringBuilder b = new StringBuilder();
            for (String part : c.split("\\+")) {
                if (b.length() > 0) b.append('+');
                b.append(part.matches("[0-9A-F]{6}|[0-9A-F]{9}") ? part.replaceAll("(...)(?=.)", "$1-") : part);
            }
            return b.toString();
        }
        if (s == Sys.SNES && !c.isEmpty()) {
            StringBuilder b = new StringBuilder();
            for (String part : c.split("\\+")) {
                if (b.length() > 0) b.append('+');
                b.append(part.matches("[0-9A-F]{6}:[0-9A-F]{2}") ? part.replace(":", "") : part);
            }
            return b.toString();
        }
        if (s != Sys.NES || c.isEmpty()) return c;
        StringBuilder b = new StringBuilder();
        for (String part : c.split("\\+")) {
            String j = part.replace("-", "");
            if (b.length() > 0) b.append('+');
            b.append(j.matches("[APZLGITYEOXUKSVN]{6}|[APZLGITYEOXUKSVN]{8}") ? j : part);
        }
        return b.toString();
    }

    // ---------------------------------------------------------------- cheat files (RetroArch .cht)
    /** One cheat of a file: its description, its code made ready for the core, whether the core reads it (else why not),
     *  and whether the file switches it on. */
    static final class Entry { String d = "", c = "", why = ""; boolean ok, def; }

    /**
     * Reads a RetroArch cheat file: "cheats = N", then cheatK_desc, cheatK_code (codes joined with + are one cheat) and
     * cheatK_enable for each. Files saved by newer RetroArch versions may instead give cheatK_handler = 1 with an address
     * and value (RetroArch's own cheat engine): a plain "set to" of 8 or 16 bits inside the NES's RAM becomes raw codes;
     * the rest are listed as not supported, as are codes the core can't read.
     */
    static List<Entry> parseCht(String text, Sys s) {
        java.util.Map<String, String> kv = new java.util.HashMap<String, String>();
        for (String line : text.split("\r?\n|\r")) {
            String t = line.trim();
            if (t.isEmpty() || t.startsWith("#")) continue;
            int eq = t.indexOf('=');
            if (eq <= 0) continue;
            String k = t.substring(0, eq).trim().toLowerCase(Locale.ROOT), v = t.substring(eq + 1).trim();
            if (v.length() >= 2 && v.startsWith("\"") && v.endsWith("\"")) v = v.substring(1, v.length() - 1);
            if (kv.size() < 20000) kv.put(k, v);
        }
        int n = 0;
        try { n = Integer.parseInt(kv.containsKey("cheats") ? kv.get("cheats") : "0"); } catch (NumberFormatException e) { n = 0; }
        if (n <= 0) while (n < 2000 && (kv.containsKey("cheat" + n + "_desc") || kv.containsKey("cheat" + n + "_code"))) n++;
        List<Entry> out = new ArrayList<Entry>();
        for (int i = 0; i < Math.min(n, 2000); i++) {
            String pre = "cheat" + i + "_";
            Entry e = new Entry();
            e.d = clip(kv.containsKey(pre + "desc") ? kv.get(pre + "desc") : "", 120);
            e.def = "true".equalsIgnoreCase(kv.get(pre + "enable"));
            String raw = kv.containsKey(pre + "code") ? kv.get(pre + "code") : "";
            if ("1".equals(kv.get(pre + "handler"))) raw = fromRetroArch(s, kv, pre);
            if (raw == null || raw.trim().isEmpty()) {
                e.c = clip(kv.containsKey(pre + "code") ? kv.get(pre + "code") : "", 60);
                e.why = "not supported (RetroArch's own cheat type)";
            } else {
                e.c = normalize(s, raw);
                String bad = e.c.isEmpty() ? raw : unsupported(s, e.c);
                e.ok = bad == null;
                if (!e.ok) { e.why = "not supported: " + clip(bad, 30); e.c = clip(raw, 60); }
            }
            if (e.d.isEmpty()) e.d = e.c.isEmpty() ? "Cheat " + (i + 1) : e.c;
            out.add(e);
        }
        return out;
    }
    /** RetroArch's own cheat (handler 1) as raw NES codes, or null if it isn't a plain write of 8 or 16 bits into RAM.
     *  memory_search_size 3 is 8 bits, 4 is 16; cheat_type 1 is "set to value". */
    private static String fromRetroArch(Sys s, java.util.Map<String, String> kv, String pre) {
        if (s != Sys.NES) return null;
        try {
            int type = Integer.parseInt(kv.containsKey(pre + "cheat_type") ? kv.get(pre + "cheat_type") : "1");
            int size = Integer.parseInt(kv.containsKey(pre + "memory_search_size") ? kv.get(pre + "memory_search_size") : "3");
            long addr = Long.parseLong(kv.get(pre + "address")), val = Long.parseLong(kv.get(pre + "value"));
            boolean big = "true".equalsIgnoreCase(kv.get(pre + "big_endian"));
            if (type != 1 || (size != 3 && size != 4)) return null;
            int bytes = size == 3 ? 1 : 2;
            if (addr < 0 || addr + bytes > 0x800 && (addr < 0x6000 || addr + bytes > 0x8000)) return null;
            StringBuilder b = new StringBuilder();
            for (int k = 0; k < bytes; k++) {
                long v = bytes == 1 ? val : big ? (val >> (8 * (1 - k))) : (val >> (8 * k));
                if (b.length() > 0) b.append('+');
                b.append(String.format(Locale.ROOT, "%04X:%02X", addr + k, v & 0xFF));
            }
            return b.toString();
        } catch (Exception e) { return null; }
    }
    static String clip(String t, int n) { return t.length() > n ? t.substring(0, n) : t; }

    /** A file cheat's name for the switches: its description and code, so they survive the file being edited. */
    static String id(JSONObject o) { return o.optString("d") + "\n" + o.optString("c"); }
    static String fileKey(String game) { return "chtFile:" + game; }
    static String onKey(String game) { return "chtOn:" + game; }
    /** The game's cheat file: {"label": its name, "src": "auto" (found in the ROM folder) or "picked", "list": [...]}, or null. */
    static JSONObject file(SharedPreferences p, String game) {
        try { String f = p.getString(fileKey(game), ""); return f.isEmpty() ? null : new JSONObject(f); } catch (Exception e) { return null; }
    }
    static java.util.Set<String> fileOn(SharedPreferences p, String game) {
        java.util.Set<String> on = new java.util.HashSet<String>();
        try { JSONArray a = new JSONArray(p.getString(onKey(game), "[]")); for (int i = 0; i < a.length(); i++) on.add(a.getString(i)); }
        catch (Exception ignored) { }
        return on;
    }
    private static void putOn(SharedPreferences p, String game, java.util.Set<String> on) {
        p.edit().putString(onKey(game), new JSONArray(on).toString()).apply();
    }
    /** Keeps a cheat file's list for the game. The first time the game has a file, the cheats the file switches on start on;
     *  after that the player's own switches stay (by description and code). */
    static void setFile(SharedPreferences p, String game, String label, String src, List<Entry> list) {
        try {
            JSONArray a = new JSONArray();
            for (Entry e : list) a.put(new JSONObject().put("d", e.d).put("c", e.c).put("ok", e.ok).put("why", e.why).put("def", e.def));
            JSONObject was = file(p, game);
            boolean other = was == null || !clip(label, 120).equals(was.optString("label"));
            p.edit().putString(fileKey(game), new JSONObject().put("label", clip(label, 120)).put("src", src).put("list", a).toString()).apply();
            if (other || !p.contains(onKey(game))) {
                java.util.Set<String> on = new java.util.HashSet<String>();
                for (int i = 0; i < a.length(); i++) if (a.getJSONObject(i).optBoolean("def") && a.getJSONObject(i).optBoolean("ok")) on.add(id(a.getJSONObject(i)));
                putOn(p, game, on);
            }
        } catch (Exception ignored) { }
    }
    /** Forgets the game's file and its switches. "off" also stops cheats/NAME.cht being picked up again at the next start;
     *  picking a file by hand turns it back on. */
    static void removeFile(SharedPreferences p, String game) { p.edit().putString(fileKey(game), "{\"src\":\"off\"}").remove(onKey(game)).apply(); }
    static void fileSwitch(SharedPreferences p, String game, int i, boolean on) {
        JSONObject f = file(p, game);
        JSONObject o = f == null || f.optJSONArray("list") == null ? null : f.optJSONArray("list").optJSONObject(i);
        if (o == null || !o.optBoolean("ok")) return;
        java.util.Set<String> s = fileOn(p, game);
        if (on) s.add(id(o)); else s.remove(id(o));
        putOn(p, game, s);
    }
    static void fileAllOff(SharedPreferences p, String game) { putOn(p, game, new java.util.HashSet<String>()); }
    /** The file and each cheat's switch, for the CHEATS page. */
    static String fileJson(SharedPreferences p, String game) {
        JSONObject f = file(p, game);
        if (f == null) return "null";
        if (f.optJSONArray("list") == null) return "{\"src\":\"off\"}";
        java.util.Set<String> on = fileOn(p, game);
        JSONArray l = f.optJSONArray("list");
        if (l != null) for (int i = 0; i < l.length(); i++) {
            JSONObject o = l.optJSONObject(i);
            if (o != null) try { o.put("on", o.optBoolean("ok") && on.contains(id(o))); } catch (Exception ignored) { }
        }
        return f.toString();
    }

    static String hint(Sys s) {
        return s == Sys.NES ? "code: SXIOPO or 0075:09" : s == Sys.MD ? "code: ABCD-EFGH or FF0010:09" : s == Sys.SNES ? "code: DD32-6DAD or 7E0DCF:0F"
            : s == Sys.GB ? "code: 01FF16D0 or 00A-17B-C49"
            : s == Sys.GBA ? "code: lines of XXXXXXXX YYYYYYYY (or YYYY)" : s == Sys.NDS ? "code: lines of XXXXXXXX YYYYYYYY"
            : s == Sys.PSX ? "code: lines of XXXXXXXX YYYY" : "code";
    }
    /** The first part of a cleaned code the system's core can't read, or null if it reads them all. */
    static String unsupported(Sys s, String code) {
        if (s == Sys.GBA || s == Sys.NDS || s == Sys.PSX) return wholeBad(s, code);
        for (String part : code.split("\\+")) {
            if (part.isEmpty()) continue;
            String re = s == Sys.NES ? NES : s == Sys.MD ? MD : s == Sys.SNES ? SNES : s == Sys.GB ? GB : "[0-9A-F:?\\-]{1,15}";
            if (!part.matches(re)) return part;
        }
        return null;
    }
    /** For the GBA, DS and PS1: the code must be whole lines of an 8-digit word and a second word (8 digits; on the GBA
     *  also 4; on the PS1 always 4). */
    private static String wholeBad(Sys s, String code) {
        if (code.length() > MAX_WHOLE) return "too long";
        String[] p = code.split("\\+");
        if (s == Sys.NDS && p.length > MAX_DS_WORDS) return "more than 64 lines";
        for (int i = 0; i < p.length; i += 2) {
            if (!p[i].matches("[0-9A-F]{8}")) return p[i];
            if (i + 1 >= p.length) return p[i] + " (half a line)";
            if (!p[i + 1].matches(s == Sys.GBA ? "[0-9A-F]{8}|[0-9A-F]{4}" : s == Sys.PSX ? "[0-9A-F]{4}" : "[0-9A-F]{8}")) return p[i + 1];
        }
        return null;
    }
}

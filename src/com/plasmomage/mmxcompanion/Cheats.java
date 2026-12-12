package com.plasmomage.mmxcompanion;

import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * The one app's cheat codes, kept per game (by its save name) in the app's settings: [{"d": what it does, "c": code,
 * "on": switched on}]. The switched-on codes go to the core as they are (Native.setCheats; see native/l2core.c), and once
 * one is used achievements stay off until the game is started again (Emu). Codes joined with + are one cheat.
 * docs/PLAN_ONE_APP.md, "Cheats".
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
    /** The switched-on codes, space separated, as Native.setCheats takes them. */
    static String active(SharedPreferences p, String game) {
        JSONArray a = list(p, game);
        StringBuilder b = new StringBuilder();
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
        return c.length() > 400 ? "" : c;
    }

    /** What the NES core (FCEUmm) reads: Game Genie (6 or 8 letters), raw AAAA:VV and AAAA?CC:VV, and Pro Action Replay (8 hex digits). */
    static final String NES = "[APZLGITYEOXUKSVN]{6}|[APZLGITYEOXUKSVN]{8}|[0-9A-F]{4}:[0-9A-F]{2}|[0-9A-F]{4}\\?[0-9A-F]{2}:[0-9A-F]{2}|[0-9A-F]{8}";
    static String hint(Sys s) { return s == Sys.NES ? "code: SXIOPO or 0075:09" : "code"; }
    /** The first part of a cleaned code the system's core can't read, or null if it reads them all. */
    static String unsupported(Sys s, String code) {
        for (String part : code.split("\\+")) {
            if (part.isEmpty()) continue;
            if (s == Sys.NES ? !part.matches(NES) : !part.matches("[0-9A-F:?\\-]{1,15}")) return part;
        }
        return null;
    }
}

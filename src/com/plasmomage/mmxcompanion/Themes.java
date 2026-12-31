package com.plasmomage.mmxcompanion;

import android.content.Context;

/**
 * The page's themes (assets/themes.css): one choice for the whole app, the library and the companion page alike, kept in
 * the app's preferences. Until the player picks one, the app's own default (pack.json "theme", Pack.theme). Packs can't
 * read or change it. The colours here are the parts Android draws itself: the edge tab of the sliding page and the
 * shade over the game behind it.
 */
final class Themes {
    private Themes() { }

    static final String[] IDS = { "gothic", "pixel", "neon", "grimoire", "slate", "sticker", "hunter", "crystal", "visor", "adventurer", "weyard" };
    /** Per theme, in IDS order: the edge tab's colour and the shade's colour (ARGB, drawn at half strength). */
    private static final int[] HANDLE = { 0xFFF0D58A, 0xFFF7DF7A, 0xFF00E5FF, 0xFFD9A441, 0xFF19D3C5, 0xFFFFE48A, 0xFFFFC21A, 0xFFB8BDE0, 0xFF5FE3F3, 0xFF5FD8E4, 0xFFD8AE55 };
    private static final int[] SCRIM = { 0xFF000000, 0xFF0B1640, 0xFF12061F, 0xFF2A170C, 0xFF000000, 0xFF5A2A45, 0xFF061019, 0xFF101233, 0xFF040D11, 0xFF101815, 0xFF0C1626 };

    static boolean valid(String t) {
        for (String s : IDS) if (s.equals(t)) return true;
        return false;
    }

    /** The themes the player may pick: a franchise app (pack.json "onlyPacks") offers Modern Slate and its own theme only;
     *  the all-in-one app offers them all. */
    static String[] offered() {
        if (Pack.onlyPacks == null || "slate".equals(Pack.theme)) return IDS;
        return new String[] { "slate", Pack.theme };
    }

    static boolean offers(String t) {
        for (String s : offered()) if (s.equals(t)) return true;
        return false;
    }

    /** For the pages (Native.themes, Lib.themes): the offered ids, comma-separated. */
    static String list() { return android.text.TextUtils.join(",", offered()); }

    static String get(Context c) {
        String t = Folders.prefs(c).getString("theme", Pack.theme);
        return offers(t) ? t : offers(Pack.theme) ? Pack.theme : "slate";   // a theme picked before 0.10 that is no longer offered
    }

    static void set(Context c, String t) { if (offers(t)) Folders.prefs(c).edit().putString("theme", t).apply(); }

    private static int at(String t) { for (int i = 0; i < IDS.length; i++) if (IDS[i].equals(t)) return i; return IDS.length - 1; }
    // a theme with no colours here yet falls back to the last ones, never past the end (0.10-0.12 crashed on Crystal Menu)
    static int handle(String t) { return HANDLE[Math.min(at(t), HANDLE.length - 1)]; }
    static int scrim(String t) { return SCRIM[Math.min(at(t), SCRIM.length - 1)]; }
}

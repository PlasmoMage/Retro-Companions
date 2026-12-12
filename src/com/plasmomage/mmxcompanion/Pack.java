package com.plasmomage.mmxcompanion;

import android.content.Context;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;

/**
 * The game pack this app was built with (assets/pack.json, copied from packs/NAME/ by tools/build_apk.sh). Everything about
 * which games the app plays lives there, so the Java side has no game names in it. See docs/TEMPLATE.md.
 */
final class Pack {
    private Pack() { }

    /** App name, the RetroAchievements user-agent name, and the start of each game's ROM and save-state file names. */
    static String name = "Companion", agent = "Companion", filePrefix = "game";
    /** Per game, in pack order: its number (1, 2 ...), its system, the header title ("" if none), the SNES region byte
     *  (-1 = any), the GBA game code, and the NES CRC32 (-1 if none). How Rom.identify tells them apart. */
    static int[] ids = new int[0], regions = new int[0];
    static Sys[] systems = new Sys[0];
    static String[] titles = new String[0], codes = new String[0];
    static long[] crcs = new long[0];
    /** The one app (app/pack.json, docs/PLAN_ONE_APP.md): no fixed games; LibraryActivity lists the player's ROM folder and
     *  starts LinkActivity with one of them. Its system is libSys. */
    static boolean library;
    static Sys libSys = Sys.NES;
    /** The systems the one app has cores for, by name. */
    static String[] librarySystems = new String[0];
    /** The one app's pack catalog (catalog.json) and the only place its zips may come from (Catalog). */
    static String catalog = "", catalogFiles = "";

    static void load(Context c) {
        try {
            InputStream in = c.getAssets().open("pack.json");
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            for (int n; (n = in.read(buf)) > 0; ) o.write(buf, 0, n);
            in.close();
            JSONObject j = new JSONObject(o.toString("UTF-8"));
            name = j.optString("name", name);
            agent = j.optString("agent", name.replace(" ", ""));
            filePrefix = j.optString("filePrefix", filePrefix);
            library = j.optBoolean("library", false);
            catalog = j.optString("catalog", "");
            catalogFiles = j.optString("catalogFiles", "");
            JSONArray ls = j.optJSONArray("systems");
            if (ls != null) { librarySystems = new String[ls.length()]; for (int i = 0; i < ls.length(); i++) librarySystems[i] = ls.getString(i); }
            JSONArray g = j.optJSONArray("games");
            if (g == null) g = new JSONArray();
            int n = g.length();
            ids = new int[n]; regions = new int[n]; systems = new Sys[n]; titles = new String[n]; codes = new String[n]; crcs = new long[n];
            for (int i = 0; i < n; i++) {
                JSONObject e = g.getJSONObject(i);
                ids[i] = e.getInt("id");
                systems[i] = Sys.of(e.optString("system", "snes"));
                titles[i] = e.optString("header", "");
                regions[i] = e.optInt("region", -1);
                codes[i] = e.optString("code", "");
                String crc = e.optString("crc32", "");
                crcs[i] = crc.isEmpty() ? -1 : Long.parseLong(crc, 16);
            }
        } catch (Exception e) {
            android.util.Log.e("Companion", "assets/pack.json: " + e);
        }
    }

    /** The system of the pack's game number id (SNES if there is no such game). */
    static Sys system(int id) {
        if (library) return libSys;
        for (int i = 0; i < ids.length; i++) if (ids[i] == id) return systems[i];
        return Sys.SNES;
    }
}

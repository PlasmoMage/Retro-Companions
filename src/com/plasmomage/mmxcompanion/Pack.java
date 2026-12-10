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
    /** Per game, in pack order: its number (1, 2 ...), the header title, and the region byte (-1 = any). */
    static int[] ids = new int[0], regions = new int[0];
    static String[] titles = new String[0];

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
            JSONArray g = j.getJSONArray("games");
            ids = new int[g.length()]; regions = new int[g.length()]; titles = new String[g.length()];
            for (int i = 0; i < g.length(); i++) {
                JSONObject e = g.getJSONObject(i);
                ids[i] = e.getInt("id");
                titles[i] = e.getString("header");
                regions[i] = e.optInt("region", -1);
            }
        } catch (Exception e) {
            android.util.Log.e("Companion", "assets/pack.json: " + e);
        }
    }
}

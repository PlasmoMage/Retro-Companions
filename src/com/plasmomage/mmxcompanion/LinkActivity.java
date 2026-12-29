package com.plasmomage.mmxcompanion;

import android.app.Activity;
import java.io.OutputStream;
import android.provider.MediaStore;
import android.os.Build;
import android.content.ContentValues;
import android.app.ActivityOptions;
import android.app.Presentation;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.database.Cursor;
import android.hardware.display.DisplayManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.view.Display;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.animation.ValueAnimator;
import android.graphics.Rect;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.VelocityTracker;
import android.view.ViewConfiguration;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.RandomAccessFile;

/**
 * A second-screen companion for SNES, NES, GBA and DS games (the games and the page come from a game pack: packs/NAME, docs/TEMPLATE.md). Adapted from Lufia II Dual. The game runs in this app's own core (bsnes, FCEUmm or mGBA)
 * on one screen and the companion page fills the other (a second display such as the AYN Thor's lower screen gets the page through
 * a Presentation; on one screen the two sit side by side or one above the other).
 *
 * Built on Super Mario Advance Dual and Link by Jack (github.com/Nihilspire/SMBA-Dual-Screen-Mods, GPL-2.0-or-later; credit:
 * "playtester"), by way of Sacred Stones DS. This app is GPL-3.0-or-later because bsnes is GPL-3.0. Nothing from the game ships:
 * the player picks their own ROM, and the page reads its tables at run time.
 */
public class LinkActivity extends Activity {
    static final int SLOTS = 8;
    static final java.util.Map<String, String> CORES = new java.util.HashMap<String, String>();
    static { CORES.put("snes", "bsnes"); CORES.put("nes", "FCEUmm"); CORES.put("gba", "mGBA"); CORES.put("nds", "melonDS"); CORES.put("gb", "SameBoy"); }
    /** From the manifest, which tools/build_apk.sh fills in from the pack's pack.json. */
    static String VERSION = "?";
    static final int PICK_ROM = 1, PICK_CHT = 2, PICK_EXPORT = 3;
    /** The one app (Pack.library): LibraryActivity starts this activity with the game to play, already copied into the app's
     *  storage (EXTRA_ROM), its name for save files (EXTRA_NAME: NAME.srm, states/NAME), its file name in the ROM folder,
     *  its system and the CRC32 of the ROM without its iNES header. */
    static final String EXTRA_ROM = "com.plasmomage.mmxcompanion.ROM", EXTRA_NAME = "com.plasmomage.mmxcompanion.NAME",
        EXTRA_FILE = "com.plasmomage.mmxcompanion.FILE", EXTRA_SYSTEM = "com.plasmomage.mmxcompanion.SYSTEM",
        EXTRA_FACTS = "com.plasmomage.mmxcompanion.FACTS";
    /** The one app, a checklist game (Packs.checklist): the id of the pack (EXTRA_CHECKLIST) and its game number
     *  (EXTRA_GAME); EXTRA_FILE is the game's name and EXTRA_SYSTEM its system label. The pack's pages open with no game
     *  running: no emulator, no memory, no ROM, nothing to save but the pack's own ticks (kept per game, as always). */
    static final String EXTRA_CHECKLIST = "com.plasmomage.mmxcompanion.CHECKLIST", EXTRA_GAME = "com.plasmomage.mmxcompanion.GAME";
    /** A checklist game is open (EXTRA_CHECKLIST): the page alone fills the screen. */
    boolean checklist;
    String listPack = "", listLabel = "";
    /** The one app: the game's name for its save files, and the CRC32 shown on the GAME page. */
    /** The one app's game: its save name, its CRC32 (NES: without the iNES header) and its header serial (Genesis). */
    String libName = "";
    Rom.Facts libFacts = new Rom.Facts();
    /** The one app: the companion pack for the loaded game, or null (then the app's own GAME page shows). */
    volatile Packs.Info pack;
    volatile boolean packGetting;
    volatile String packGetError = "";
    /** Where the one app serves its page from (PageServer); nothing is ever fetched from this host. */
    static final String ORIGIN = "https://appassets.androidplatform.net";
    /** Which of the pack's games is loaded (1, 2 ...; e.g. Mega Man X, X2, X3), 0 for none. Picked from the cartridge header (Rom.identify). */
    volatile int gameId;

    WebView web;
    volatile int ffSpeed = 4;
    volatile boolean ffMusic = true;
    GameView game;
    /** A DS game's bottom screen on the second display (the Retroid Pocket Duo's lower screen); the page is then the drawer. */
    GameView gameLow;
    /** The presentation shows gameLow (a DS game) rather than the page. */
    boolean presDs;
    /** One screen, DS game: 0 whichever fits bigger, 1 one above the other, 2 side by side. */
    int dsLayout;
    LinearLayout root;
    FrameLayout linkPane;
    Presentation presentation;
    DisplayManager displays;
    SharedPreferences prefs;
    volatile boolean labelButtons = true;   // true: pad A/B/X/Y are the game's A/B/X/Y (by label); false: by position (NES and GBA alike: the lower button is B)
    File romFile;
    volatile int romState;                  // 0 none, 1 wrong file, 2 the right ROM
    volatile String romName = "";
    volatile int importPct = -1;            // a chosen file is being copied in: percent done (0 if its size is unknown), else -1
    boolean ambient;
    int split;                          // one screen: 0 game bigger, 1 even, 2 page bigger, 3 full game with the page swiped in (default)
    FrameLayout frame;                  // holds root, and in swipe mode the scrim, the page drawer and its handle on top
    View scrim, handle;
    boolean drawerOn;                   // swipe mode is laid out: linkPane is a drawer over the game
    float drawerX = -1e6f;              // the drawer's left edge: 0 = open, -drawerW = closed
    volatile boolean coverOn;           // the page shows its start screen (no ROM, CONTINUE, an error): keep it open
    int drawerW = 1;
    ValueAnimator drawerAnim;
    int filter;
    /** The player has tapped CONTINUE (or START) on this launch; until then nothing runs. */
    volatile boolean go;
    volatile boolean menuOpen;              // the states screen is up: the game stays paused
    Emu emu;
    int keys;                               // buttons held (RETRO_DEVICE_ID_JOYPAD bits)
    final Handler ui = new Handler(Looper.getMainLooper());

    // RETRO_DEVICE_ID_JOYPAD_* bits
    static final int B = 1, Y = 1 << 1, SELECT = 1 << 2, START = 1 << 3, UP = 1 << 4, DOWN = 1 << 5, LEFT = 1 << 6, RIGHT = 1 << 7,
            A = 1 << 8, X = 1 << 9, L = 1 << 10, R = 1 << 11, L2 = 1 << 12, R2 = 1 << 13, L3 = 1 << 14;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        Pack.load(this);
        if (!Pack.library && reopenOnMainDisplay(this, LinkActivity.class)) { moving = true; return; }
        VERSION = appVersion(this);
        prefs = getSharedPreferences("mmxcompanion", MODE_PRIVATE);
        labelButtons = prefs.getBoolean("labelButtons", true);
        filter = prefs.getInt("filter", 0);
        ambient = prefs.getBoolean("ambient", true);
        split = prefs.getInt("split", 3);
        dsLayout = prefs.getInt("dsLayout", 0);
        ffSpeed = prefs.getInt("ffSpeed", 4);
        ffMusic = prefs.getBoolean("ffMusic", true);
        gameId = prefs.getInt("game", 0);
        romFile = romFileFor(gameId);                         // e.g. x1.sfc, f4.nes (Pack.filePrefix); each game keeps its own states
        if (Pack.library) {                                   // the one app: the game LibraryActivity picked
            Intent in = getIntent();
            String rom = in == null ? null : in.getStringExtra(EXTRA_ROM);
            listPack = in == null ? null : in.getStringExtra(EXTRA_CHECKLIST);
            checklist = listPack != null;
            if (checklist) {                                  // a checklist game: the pack's pages and nothing else
                gameId = in.getIntExtra(EXTRA_GAME, 0);
                romName = in.getStringExtra(EXTRA_FILE) == null ? "" : in.getStringExtra(EXTRA_FILE);
                listLabel = in.getStringExtra(EXTRA_SYSTEM) == null ? "" : in.getStringExtra(EXTRA_SYSTEM);
                libName = "checklist-" + listPack + "-" + gameId;
                romFile = new File(getFilesDir(), "no-rom");
                go = true;                                    // romState stays 0, so startEmu never runs
            } else {
                if (rom == null || in.getStringExtra(EXTRA_NAME) == null) { moving = true; finish(); return; }
                Pack.libSys = Sys.of(in.getStringExtra(EXTRA_SYSTEM));
                libName = in.getStringExtra(EXTRA_NAME);
                libFacts = Rom.Facts.of(in.getStringExtra(EXTRA_FACTS));
                romName = in.getStringExtra(EXTRA_FILE) == null ? libName : in.getStringExtra(EXTRA_FILE);
                romFile = new File(rom);
                gameId = 1; go = true;                        // just picked in the library: no START screen
            }
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        web = new WebView(this);
        web.setBackgroundColor(0xFF000000);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        if (Pack.library) {                                   // the one app: the page holds untrusted pack content (PageServer)
            s.setAllowFileAccess(false);
            s.setAllowContentAccess(false);
            s.setAllowFileAccessFromFileURLs(false);
            s.setAllowUniversalAccessFromFileURLs(false);
            s.setGeolocationEnabled(false);
            s.setJavaScriptCanOpenWindowsAutomatically(false);
            s.setSupportMultipleWindows(false);
            s.setMediaPlaybackRequiresUserGesture(true);
            s.setSaveFormData(false);
            web.setWebViewClient(new PageServer());
        } else web.setWebViewClient(new WebViewClient());
        web.addJavascriptInterface(new Bridge(), "Native");

        root = new LinearLayout(this);
        root.setBackgroundColor(0xFF000000);
        linkPane = new FrameLayout(this);
        linkPane.addView(web, new FrameLayout.LayoutParams(-1, -1));
        game = new GameView(this); game.setFilter(filter); game.setAmbient(ambient);
        gameLow = new GameView(this, game.lock); gameLow.setFilter(filter); gameLow.setMode(GameView.DS_BOTTOM);
        root.addView(game, new LinearLayout.LayoutParams(0, -1, 1));
        root.addView(linkPane, new LinearLayout.LayoutParams(0, -1, 1));
        frame = new FrameLayout(this);
        frame.addView(root, new FrameLayout.LayoutParams(-1, -1));
        scrim = new View(this); scrim.setVisibility(View.GONE);
        frame.addView(scrim, new FrameLayout.LayoutParams(-1, -1));
        handle = new View(this);                               // a faint tab on the left edge: swipe (or tap) it for the page
        handle.setAlpha(0.45f); handle.setVisibility(View.GONE);
        themeEdge();
        frame.addView(handle, new FrameLayout.LayoutParams(dp(5), dp(56), Gravity.LEFT | Gravity.CENTER_VERTICAL));
        setContentView(frame);
        immersive();
        displays = (DisplayManager) getSystemService(Context.DISPLAY_SERVICE);
        displays.registerDisplayListener(new DisplayManager.DisplayListener() {
            public void onDisplayAdded(int id) { updatePresentation(); }
            public void onDisplayRemoved(int id) { updatePresentation(); }
            public void onDisplayChanged(int id) { arrange(); }
        }, ui);
        updatePresentation();
        arrange();
        root.addOnLayoutChangeListener(new View.OnLayoutChangeListener() {   // the split needs the window's real size
            public void onLayoutChange(View v, int l, int t, int r, int b, int ol, int ot, int or, int ob) {
                if (r - l != or - ol || b - t != ob - ot) ui.post(new Runnable() { public void run() { arrange(); } });
            }
        });
        if (checklist) {                                       // no game: the checklist's pack alone, or back to the library
            new Thread(new Runnable() { public void run() {
                pack = Packs.checklist(LinkActivity.this, listPack, gameId);
                ui.post(new Runnable() { public void run() {
                    if (pack == null) { finish(); return; }
                    web.loadUrl(ORIGIN + "/app/index.html");
                } });
            } }, "checklist").start();
            return;
        }
        new Thread(new Runnable() { public void run() {
            checkRom();
            raStart();
            if (Pack.library && Pack.libSys == Sys.PSX) discFirst();         // a PS1 disc says what it is once it is loaded
            if (Pack.library) {
                pack = Packs.find(LinkActivity.this, Pack.libSys, libFacts);
                if (pack != null) gameId = pack.game;
                findCheatFile();
            }
            ui.post(new Runnable() { public void run() {
                web.loadUrl(Pack.library ? ORIGIN + "/app/index.html" : "file:///android_asset/index.html");
                startEmu();
                if (pack != null && pack.writes && Packs.writeAllowed(LinkActivity.this, pack.id) == null) askWrites();
            } });
        } }, "rom").start();
    }

    /** PS1: starts the game, then waits (up to 30 s) for the core to have the disc's serial from SYSTEM.CNF, which is what
     *  packs match it by (Rom.psxSerial). The page loads after that. */
    void discFirst() {
        final Object done = new Object();
        ui.post(new Runnable() { public void run() { startEmu(); synchronized (done) { done.notifyAll(); } } });
        synchronized (done) { try { done.wait(5000); } catch (InterruptedException ignored) { } }
        for (int i = 0; i < 300; i++) {
            Emu e = emu;
            if (e != null && !e.error.isEmpty()) return;
            if (e != null && e.started) { libFacts.serial = Rom.psxSerial(Native.discId()); return; }
            try { Thread.sleep(100); } catch (InterruptedException x) { return; }
        }
    }

    /**
     * The one app's page server. The page is served from ORIGIN:
     *   /app/NAME        the app's own page files (assets/, top level only)
     *   /pack/PATH       the loaded game's pack's files, nothing else
     *   /ra/PATH         RetroAchievements badges, fetched by the app from media.retroachievements.org
     * Every other request, to any host, gets an empty 403, and no link can navigate the page anywhere. Each answer carries a
     * Content-Security-Policy that allows nothing but this origin (and data: images and fonts). The pack's scripts run in a
     * Web Worker without network functions (assets/packworker.js), and its HTML is cleaned before it is shown (packhost.js).
     */
    static final String CSP = "default-src 'none'; script-src 'self'; worker-src 'self'; child-src 'self'; style-src 'self' 'unsafe-inline'; "
        + "img-src 'self' data:; font-src 'self' data:; connect-src 'none'; frame-src 'none'; object-src 'none'; media-src 'none'; "
        + "manifest-src 'none'; base-uri 'none'; form-action 'none'";
    static final String[] APP_FILES = { "index.html", "shell.js", "fonts.css", "themes.css", "game.js", "packhost.js", "packworker.js" };
    final class PageServer extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return true; }
        @Override public boolean shouldOverrideUrlLoading(WebView v, android.webkit.WebResourceRequest r) { return true; }
        @Override public android.webkit.WebResourceResponse shouldInterceptRequest(WebView v, android.webkit.WebResourceRequest r) {
            return serve(r.getUrl(), r.getMethod());
        }
        @Override public android.webkit.WebResourceResponse shouldInterceptRequest(WebView v, String url) { return serve(Uri.parse(url), "GET"); }
    }
    android.webkit.WebResourceResponse serve(Uri u, String method) {
        InputStream in = null; String path = null;
        try {
            String p = u.getPath();
            if ("GET".equals(method) && "https".equals(u.getScheme()) && "appassets.androidplatform.net".equals(u.getHost()) && p != null) {
                if (p.startsWith("/app/")) {
                    String f = p.substring(5);
                    for (String a : APP_FILES) if (a.equals(f)) { path = f; in = getAssets().open(f); }
                } else if (p.startsWith("/pack/") && pack != null) {
                    path = p.substring(6);
                    in = Packs.open(this, pack, path);
                } else if (p.startsWith("/ra/")) {
                    path = p.substring(4);
                    in = raImage(path);
                }
            }
        } catch (Exception e) { in = null; }
        java.util.Map<String, String> h = new java.util.HashMap<String, String>();
        h.put("Content-Security-Policy", CSP);
        h.put("X-Content-Type-Options", "nosniff");
        h.put("Cache-Control", "no-store");
        if (in == null) return new android.webkit.WebResourceResponse("text/plain", "utf-8", 403, "Refused", h, new java.io.ByteArrayInputStream(new byte[0]));
        String mime = Packs.mime(path);
        return new android.webkit.WebResourceResponse(mime, mime.startsWith("text/") || mime.endsWith("json") ? "utf-8" : null, 200, "OK", h, in);
    }
    /** A RetroAchievements picture (badge, game icon, user picture), kept in the cache folder. Only those paths are fetched. */
    InputStream raImage(String path) throws java.io.IOException {
        if (path == null || !path.matches("(Badge|Images|UserPic)/[A-Za-z0-9_\\-]{1,64}\\.png")) return null;
        File f = new File(new File(getCacheDir(), "ra"), path.replace('/', '_'));
        if (!f.isFile()) {
            f.getParentFile().mkdirs();
            java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL("https://media.retroachievements.org/" + path).openConnection();
            try {
                c.setConnectTimeout(10000); c.setReadTimeout(15000);
                c.setRequestProperty("User-Agent", Native.agent);
                if (c.getResponseCode() != 200) return null;
                byte[] b = Packs.readAll(c.getInputStream(), 1 << 20);
                File t = new File(f.getPath() + ".part");
                FileOutputStream o = new FileOutputStream(t); o.write(b); o.close();
                if (!t.renameTo(f)) return null;
            } finally { c.disconnect(); }
        }
        return new java.io.FileInputStream(f);
    }
    /** A pack that says it writes to the game's memory: asked once per pack; ⚙ → COMPANION PACK changes it later. */
    void askWrites() {
        final Packs.Info p = pack;
        new android.app.AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
            .setTitle("Let \"" + p.name + "\" change the game?")
            .setMessage("This companion pack asks to write to the game's memory (for example to refill or give items). "
                + "Writes count as cheats: achievements stay off until the game is started again. You can change this later in ⚙ → COMPANION PACK.")
            .setPositiveButton("ALLOW", new android.content.DialogInterface.OnClickListener() { public void onClick(android.content.DialogInterface d, int w) { Packs.setWriteAllowed(LinkActivity.this, p.id, true); } })
            .setNegativeButton("DON'T ALLOW", new android.content.DialogInterface.OnClickListener() { public void onClick(android.content.DialogInterface d, int w) { Packs.setWriteAllowed(LinkActivity.this, p.id, false); } })
            .setOnDismissListener(new android.content.DialogInterface.OnDismissListener() { public void onDismiss(android.content.DialogInterface d) { immersive(); } })
            .show();
    }

    // ---- cheat files: RetroArch .cht, found in the ROM folder or picked
    /** The ROM's file name without its extension: the cheat file is looked for as cheats/THAT.cht in the ROM folder. */
    String romTitle() { int d = romName.lastIndexOf('.'); return d > 0 ? romName.substring(0, d) : romName; }
    /** At game start (not on the UI thread): <ROM folder>/cheats/<ROM name>.cht, read again each time, unless the player
     *  picked a file for this game themselves. Names are matched without regard to case. */
    void findCheatFile() {
        try {
            org.json.JSONObject f = Cheats.file(prefs, libName);
            if (f != null && ("picked".equals(f.optString("src")) || "off".equals(f.optString("src")))) return;
            Uri tree = Folders.tree(this, Folders.ROM_TREE);
            if (tree == null) return;
            Folders.Doc dir = null, cht = null;
            for (Folders.Doc d : Folders.list(this, tree, Folders.rootId(tree))) if (d.dir() && d.name.equalsIgnoreCase("cheats")) dir = d;
            if (dir == null) return;
            String want = romTitle() + ".cht";
            for (Folders.Doc d : Folders.list(this, tree, dir.id)) if (!d.dir() && d.name.equalsIgnoreCase(want)) cht = d;
            if (cht == null) return;
            String text = new String(Packs.readAll(getContentResolver().openInputStream(cht.uri), 1 << 20), "UTF-8");
            Cheats.setFile(prefs, libName, "cheats/" + cht.name, "auto", Cheats.parseCht(text, Pack.libSys));
        } catch (Exception e) { android.util.Log.w("Companion", "cheat file: " + e); }
    }
    void pickCheatFile() {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
        try { startActivityForResult(i, PICK_CHT); } catch (Exception e) { game.showOsd("NO FILE PICKER"); }
    }
    /** A file the player picked: kept for this game (it is read now; the app doesn't keep access to it). */
    void loadCheatFile(final Uri u) {
        new Thread(new Runnable() { public void run() {
            String name = "cheat file", err = null;
            Cursor c = null;
            try {
                c = getContentResolver().query(u, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null);
                if (c != null && c.moveToFirst() && c.getString(0) != null) name = c.getString(0);
            } catch (Exception ignored) { } finally { if (c != null) c.close(); }
            try {
                String text = new String(Packs.readAll(getContentResolver().openInputStream(u), 1 << 20), "UTF-8");
                java.util.List<Cheats.Entry> l = Cheats.parseCht(text, Pack.libSys);
                if (l.isEmpty()) err = "NO CHEATS IN " + name.toUpperCase(java.util.Locale.ROOT);
                else Cheats.setFile(prefs, libName, name, "picked", l);
            } catch (Exception e) { err = "COULD NOT READ THE FILE (1 MB AT MOST)"; }
            final String msg = err;
            ui.post(new Runnable() { public void run() { if (msg != null) game.showOsd(msg); applyCheats(); } });
        } }, "cht").start();
    }

    /** The one app: hands this game's switched-on cheats to the core. */
    void applyCheats() {
        Emu e = emu;
        if (e != null) e.setCheats(Cheats.active(prefs, libName));
        js("window.onCheats&&onCheats()");
    }
    void cheatPrompt() {
        final android.widget.EditText d = new android.widget.EditText(this), c = new android.widget.EditText(this);
        d.setHint("what it does (optional)"); d.setSingleLine(true);
        c.setHint(Cheats.hint(Pack.system(gameId))); c.setSingleLine(true);
        c.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_FLAG_CAP_CHARACTERS
            | android.text.InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD | android.text.InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
        LinearLayout box = new LinearLayout(this); box.setOrientation(LinearLayout.VERTICAL);
        int pad = dp(16); box.setPadding(pad, pad / 2, pad, 0);
        box.addView(c, new LinearLayout.LayoutParams(-1, -2)); box.addView(d, new LinearLayout.LayoutParams(-1, -2));
        final android.app.AlertDialog dlg = new android.app.AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
            .setTitle("Add a cheat code").setView(box)
            .setPositiveButton("ADD", new android.content.DialogInterface.OnClickListener() { public void onClick(android.content.DialogInterface di, int w) {
                String code = Cheats.normalize(Pack.system(gameId), c.getText().toString());
                if (code.isEmpty()) return;
                String bad = Cheats.unsupported(Pack.system(gameId), code);
                if (bad != null) { android.widget.Toast.makeText(LinkActivity.this, "Not a code the " + Pack.system(gameId).label + " core reads: " + bad, android.widget.Toast.LENGTH_LONG).show(); return; }
                Cheats.add(prefs, libName, d.getText().toString().trim(), code);
                applyCheats();
            } })
            .setNegativeButton("CANCEL", null).create();
        dlg.getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_VISIBLE | WindowManager.LayoutParams.SOFT_INPUT_ADJUST_PAN);
        dlg.setOnDismissListener(new android.content.DialogInterface.OnDismissListener() { public void onDismiss(android.content.DialogInterface di) { immersive(); } });
        dlg.show();
        c.requestFocus();
        c.postDelayed(new Runnable() { public void run() {
            android.view.inputmethod.InputMethodManager im = (android.view.inputmethod.InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE);
            if (im != null) im.showSoftInput(c, android.view.inputmethod.InputMethodManager.SHOW_FORCED);
        } }, 250);
    }

    void raPrompt() {
        final android.widget.EditText u = new android.widget.EditText(this), p = new android.widget.EditText(this);
        u.setHint("username"); u.setSingleLine(true); u.setText(prefs.getString("raUser", ""));
        u.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD | android.text.InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS);
        p.setHint("password"); p.setSingleLine(true);
        p.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD);
        LinearLayout box = new LinearLayout(this); box.setOrientation(LinearLayout.VERTICAL);
        int pad = (int) (16 * getResources().getDisplayMetrics().density); box.setPadding(pad, pad / 2, pad, 0);
        box.addView(u, new LinearLayout.LayoutParams(-1, -2)); box.addView(p, new LinearLayout.LayoutParams(-1, -2));
        final android.app.AlertDialog d = new android.app.AlertDialog.Builder(this, android.R.style.Theme_DeviceDefault_Dialog_Alert)
            .setTitle("RetroAchievements").setView(box)
            .setPositiveButton("SIGN IN", new android.content.DialogInterface.OnClickListener() { public void onClick(android.content.DialogInterface di, int w) {
                String name = u.getText().toString().trim(), pw = p.getText().toString();
                if (name.isEmpty() || pw.isEmpty()) return;
                try { prefs.edit().putString("raUser", name).remove("raToken").apply(); Native.raLogin(name, pw, false); } catch (Throwable ignored) { }
            } })
            .setNegativeButton("CANCEL", null).create();
        d.getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_VISIBLE | WindowManager.LayoutParams.SOFT_INPUT_ADJUST_PAN);
        d.setOnDismissListener(new android.content.DialogInterface.OnDismissListener() { public void onDismiss(android.content.DialogInterface di) { immersive(); } });
        d.show();
        final android.widget.EditText first = u.getText().length() > 0 ? p : u;
        first.requestFocus();
        first.postDelayed(new Runnable() { public void run() {
            android.view.inputmethod.InputMethodManager im = (android.view.inputmethod.InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE);
            if (im != null) im.showSoftInput(first, android.view.inputmethod.InputMethodManager.SHOW_FORCED);
        } }, 250);
    }

    /** RetroAchievements: create the client, then sign back in with the saved token (never the password). */
    void raStart() {
        try {
            Native.raInit(Pack.agent);
            Native.agent = Pack.agent + "/" + VERSION + " " + Native.raAgentClause();
            String u = prefs.getString("raUser", ""), t = prefs.getString("raToken", "");
            boolean in = Native.raStatus().contains("\"login\":2");   // still signed in from the last game (the one app)
            if (!in && !u.isEmpty() && !t.isEmpty()) Native.raLogin(u, t, true);
        } catch (Throwable ignored) { }
    }

    @Override protected void onStart() { super.onStart(); if (!moving) { startEmu(); unpause(); } }
    @Override protected void onStop() {
        if (!moving && emu != null) { emu.setPaused(true); emu.flush(); }
        super.onStop();
    }
    /** Stops the emulator thread and waits for it to let go of the core (a new one can't load until it has). */
    void stopEmu() {
        Emu e = emu; emu = null;
        if (e == null) return;
        e.quit();
        try { e.join(2000); } catch (InterruptedException x) { }
    }
    @Override protected void onDestroy() {
        stopEmu();
        dismissPresentation();
        super.onDestroy();
    }
    @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); if (!moving) arrange(); }
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f && !moving) immersive(); }
    @Override public void onBackPressed() { if (checklist) finish(); else if (drawerOn && drawerX > -drawerW) slideDrawer(false); else moveTaskToBack(true); }

    void immersive() { immersive(getWindow().getDecorView()); }
    static void immersive(View v) {
        v.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
    void js(final String code) { ui.post(new Runnable() { public void run() { web.evaluateJavascript(code, null); } }); }

    // ------------------------------------------------------------------ screens
    /** One display: the game and the page side by side (wide window) or one above the other. A second display: the game fills this one. */
    void arrange() {
        boolean wide = root.getWidth() > 0 ? root.getWidth() >= root.getHeight()
            : getResources().getConfiguration().orientation == Configuration.ORIENTATION_LANDSCAPE;
        root.setOrientation(wide ? LinearLayout.HORIZONTAL : LinearLayout.VERTICAL);
        if (checklist) {                                    // no game: the page fills the screen
            layoutDrawer(false);
            game.setVisibility(View.GONE);
            linkPane.setVisibility(View.VISIBLE);
            linkPane.setLayoutParams(new LinearLayout.LayoutParams(-1, -1, 1));
            return;
        }
        boolean own = presentation != null && !presDs;      // the page has a screen of its own
        if (layoutDrawer(presDs || (!own && split == 3))) return;
        linkPane.setVisibility(own ? View.GONE : View.VISIBLE);
        LinearLayout.LayoutParams gp = (LinearLayout.LayoutParams) game.getLayoutParams(), lp = (LinearLayout.LayoutParams) linkPane.getLayoutParams();
        gp.width = wide ? 0 : -1; gp.height = wide ? -1 : 0; gp.weight = own ? 1 : (wide ? 3 : 1);
        lp.width = wide ? 0 : -1; lp.height = wide ? -1 : 0; lp.weight = wide ? 2 : 1;
        int W = root.getWidth(), H = root.getHeight();
        if (!own && split != 1 && W > 0 && H > 0) {
            if (split == 2) { gp.weight = 1; lp.weight = 1; }          // page bigger: half and half
            else {                                                        // game bigger: the picture at full size, the page gets the rest
                int minPage = Math.round(170 * getResources().getDisplayMetrics().density);
                float ar = game.layoutAspect(wide ? W - minPage : W, wide ? H : H - minPage);
                int g = wide ? Math.min(Math.round(H * ar), W - minPage) : Math.min(Math.round(W / ar), H - minPage);
                if (g > 0) { if (wide) gp.width = g; else gp.height = g; gp.weight = 0; lp.weight = 1; }
            }
        }
        game.setLayoutParams(gp); linkPane.setLayoutParams(lp);
    }

    int dp(float v) { return Math.round(v * getResources().getDisplayMetrics().density); }

    /**
     * Swipe mode (one screen, split 3): the game fills the screen and the page is a drawer that slides over it from the left.
     * Moves linkPane between the side-by-side row and the drawer as the mode changes. True when swipe mode is laid out.
     */
    boolean layoutDrawer(boolean on) {
        if (on != drawerOn) {
            ((ViewGroup) linkPane.getParent()).removeView(linkPane);
            linkPane.setTranslationX(0);
            if (on) frame.addView(linkPane, 2, new FrameLayout.LayoutParams(1, -1, Gravity.LEFT));
            else root.addView(linkPane, new LinearLayout.LayoutParams(0, -1, 1));
            drawerOn = on;
            if (!on) { scrim.setVisibility(View.GONE); handle.setVisibility(View.GONE); linkPane.setVisibility(View.VISIBLE); }
        }
        if (!on) return false;
        LinearLayout.LayoutParams gp = (LinearLayout.LayoutParams) game.getLayoutParams();
        gp.width = -1; gp.height = -1; gp.weight = 1; game.setLayoutParams(gp);
        int W = frame.getWidth() > 0 ? frame.getWidth() : getResources().getDisplayMetrics().widthPixels;
        int H = frame.getHeight() > 0 ? frame.getHeight() : getResources().getDisplayMetrics().heightPixels;
        boolean wasOpen = drawerX > -drawerW || coverOn;
        drawerW = Math.max(1, Math.min(Math.round(W * 0.9f), Math.max(dp(300), Math.round(W * 0.42f))));
        FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) linkPane.getLayoutParams();
        if (lp.width != drawerW) { lp.width = drawerW; linkPane.setLayoutParams(lp); }
        setDrawer(wasOpen ? 0 : -drawerW);
        if (Build.VERSION.SDK_INT >= 29) {                  // keep Android's back gesture off the middle of the left edge
            java.util.List<Rect> ex = new java.util.ArrayList<Rect>();
            ex.add(new Rect(0, H / 2 - dp(100), dp(32), H / 2 + dp(100)));
            frame.setSystemGestureExclusionRects(ex);
        }
        return true;
    }

    void setDrawer(float x) {
        drawerX = Math.max(-drawerW, Math.min(0, x));
        float f = 1 + drawerX / drawerW;                    // 0 closed .. 1 open
        linkPane.setTranslationX(drawerX);
        linkPane.setVisibility(f > 0 ? View.VISIBLE : View.INVISIBLE);
        scrim.setAlpha(0.5f * f);
        scrim.setVisibility(f > 0 ? View.VISIBLE : View.GONE);
        handle.setVisibility(drawerOn && f == 0 ? View.VISIBLE : View.GONE);
    }

    void slideDrawer(boolean open) {
        if (drawerAnim != null) drawerAnim.cancel();
        drawerAnim = ValueAnimator.ofFloat(drawerX, open ? 0 : -drawerW);
        drawerAnim.setDuration(180);
        drawerAnim.addUpdateListener(new ValueAnimator.AnimatorUpdateListener() {
            public void onAnimationUpdate(ValueAnimator a) { setDrawer((Float) a.getAnimatedValue()); }
        });
        drawerAnim.start();
    }

    // touch tracking for the drawer
    boolean dTrack, dDrag, dMaybe;
    float dDownX, dDownY, dStart;
    VelocityTracker dVel;

    @Override public boolean dispatchTouchEvent(MotionEvent e) {
        if (moving || !drawerOn) return super.dispatchTouchEvent(e);
        float x = e.getX(), y = e.getY(), slop = ViewConfiguration.get(this).getScaledTouchSlop();
        boolean closed = drawerX <= -drawerW, open = !closed;
        switch (e.getActionMasked()) {
            case MotionEvent.ACTION_DOWN:
                if (drawerAnim != null) drawerAnim.cancel();
                dTrack = dDrag = dMaybe = false; dDownX = x; dDownY = y; dStart = drawerX;
                if (dVel != null) dVel.recycle();
                dVel = VelocityTracker.obtain(); dVel.addMovement(e);
                if (closed && x < dp(28)) { dTrack = true; return true; }                  // from the left edge
                if (open && x > drawerX + drawerW) { dTrack = true; return true; }         // on the dimmed game
                if (open) dMaybe = true;                                                    // on the page: maybe a swipe back
                return super.dispatchTouchEvent(e);
            case MotionEvent.ACTION_MOVE:
                if (dVel != null) dVel.addMovement(e);
                if (dMaybe) {
                    float dx = x - dDownX, dy = y - dDownY;
                    if (dx < -2 * slop && Math.abs(dx) > 2 * Math.abs(dy)) {               // a leftward swipe on the page closes it
                        MotionEvent c = MotionEvent.obtain(e); c.setAction(MotionEvent.ACTION_CANCEL);
                        super.dispatchTouchEvent(c); c.recycle();
                        dMaybe = false; dTrack = dDrag = true; dDownX = x; dStart = drawerX;
                        return true;
                    }
                    return super.dispatchTouchEvent(e);
                }
                if (dTrack) {
                    if (!dDrag && Math.abs(x - dDownX) > slop) { dDrag = true; dDownX = x; }
                    if (dDrag) setDrawer(dStart + x - dDownX);
                    return true;
                }
                return super.dispatchTouchEvent(e);
            case MotionEvent.ACTION_UP:
            case MotionEvent.ACTION_CANCEL:
                if (dMaybe) { dMaybe = false; return super.dispatchTouchEvent(e); }
                if (!dTrack) return super.dispatchTouchEvent(e);
                dTrack = false;
                float v = 0;
                if (dVel != null) { dVel.addMovement(e); dVel.computeCurrentVelocity(1000); v = dVel.getXVelocity(); dVel.recycle(); dVel = null; }
                if (!dDrag) slideDrawer(closed);                                           // a tap: the edge opens, the game closes
                else if (Math.abs(v) > dp(400)) slideDrawer(v > 0);                        // a flick
                else slideDrawer(drawerX > -drawerW / 2f);
                return true;
        }
        return super.dispatchTouchEvent(e);
    }

    /**
     * The second screen, or null with one. The AYN Thor marks its lower screen as a presentation display; the Retroid Pocket
     * Duo can show its as a plain secondary display instead, so any other valid public display will do. Never the main
     * display (some handhelds mark both screens as presentation displays) and never the one the game is on.
     */
    static Display secondDisplay(DisplayManager dm, int mine) {
        if (dm == null) return null;
        for (Display d : dm.getDisplays(DisplayManager.DISPLAY_CATEGORY_PRESENTATION))
            if (d.isValid() && d.getDisplayId() != Display.DEFAULT_DISPLAY && d.getDisplayId() != mine) return d;
        for (Display d : dm.getDisplays())
            if (d.isValid() && d.getDisplayId() != Display.DEFAULT_DISPLAY && d.getDisplayId() != mine
                && (d.getFlags() & Display.FLAG_PRIVATE) == 0) return d;
        return null;
    }

    /** This instance is closing because it reopened on the main display: nothing was set up, so the lifecycle does nothing. */
    boolean moving;
    static final String EXTRA_MOVED_AT = "com.plasmomage.mmxcompanion.MOVED_AT";
    /**
     * Opened on the second screen (its icon tapped on the lower screen's launcher): start again on the main display, so the
     * game gets the main screen and the page the other one. Not again within a few seconds, in case Android keeps it there.
     */
    static boolean reopenOnMainDisplay(Activity a, Class<?> cls) {
        if (Build.VERSION.SDK_INT < 26) return false;
        int mine = a.getWindowManager().getDefaultDisplay().getDisplayId();
        if (mine == Display.DEFAULT_DISPLAY) return false;
        Intent it = a.getIntent();
        long since = System.currentTimeMillis() - (it == null ? 0 : it.getLongExtra(EXTRA_MOVED_AT, 0));
        if (since >= 0 && since < 5000) return false;
        try {
            Intent next = new Intent(it == null ? new Intent() : it).setClass(a, cls)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_MULTIPLE_TASK)
                .putExtra(EXTRA_MOVED_AT, System.currentTimeMillis());
            a.startActivity(next, ActivityOptions.makeBasic().setLaunchDisplayId(Display.DEFAULT_DISPLAY).toBundle());
            a.finishAndRemoveTask();
            return true;
        } catch (Exception e) { return false; }
    }
    static String appVersion(Context c) {
        try { return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionName; } catch (Exception e) { return "?"; }
    }
    @SuppressWarnings("deprecation")
    static int appCode(Context c) {
        try { return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode; } catch (Exception e) { return 0; }
    }

    /** Every screen Android reports, for the DEBUG page: id, size, name, and whether it is a presentation display. */
    String screensReport() {
        StringBuilder b = new StringBuilder();
        java.util.HashSet<Integer> pres = new java.util.HashSet<Integer>();
        for (Display d : displays.getDisplays(DisplayManager.DISPLAY_CATEGORY_PRESENTATION)) pres.add(d.getDisplayId());
        int mine = getWindowManager().getDefaultDisplay().getDisplayId();
        for (Display d : displays.getDisplays()) {
            android.graphics.Point p = new android.graphics.Point(); d.getRealSize(p);
            b.append("\nscreen ").append(d.getDisplayId()).append(": ").append(p.x).append('x').append(p.y).append(' ').append(d.getName())
             .append(pres.contains(d.getDisplayId()) ? ", presentation" : "").append((d.getFlags() & Display.FLAG_PRIVATE) != 0 ? ", private" : "")
             .append(d.getDisplayId() == mine ? ", game here" : "")
             .append(presentation != null && presentation.getDisplay().getDisplayId() == d.getDisplayId() ? (presDs ? ", DS bottom screen here" : ", page here") : "");
        }
        return b.toString();
    }

    /** The loaded game is a DS game: it takes both screens itself. */
    boolean dsGame() { return Pack.system(gameId).dual(); }

    void dismissPresentation() {
        if (presentation == null) return;
        if (web.getParent() != linkPane) {
            if (web.getParent() != null) ((ViewGroup) web.getParent()).removeView(web);
            linkPane.addView(web, new FrameLayout.LayoutParams(-1, -1));
        }
        if (gameLow.getParent() != null) ((ViewGroup) gameLow.getParent()).removeView(gameLow);
        try { presentation.dismiss(); } catch (Exception ignored) { }
        presentation = null; presDs = false;
        Emu e = emu; if (e != null) e.view2 = null;
    }

    /**
     * The second screen gets the page, or for a DS game its bottom screen (touch goes to the game) while the page becomes the
     * drawer on the main screen. Called again when screens come and go and when the game changes.
     */
    void updatePresentation() {
        if (checklist) { dismissPresentation(); arrange(); return; }     // the page stays on this screen
        Display mine = getWindowManager().getDefaultDisplay();
        Display target = secondDisplay(displays, mine.getDisplayId());
        boolean ds = dsGame();
        if (presentation != null && (target == null || presentation.getDisplay().getDisplayId() != target.getDisplayId() || presDs != ds))
            dismissPresentation();
        if (target != null && presentation == null) {
            try {
                presentation = new LinkPresentation(this, target);
                // The page's window can be touched but never takes input focus, so tapping it doesn't pull the controller
                // away from the game (Android moves focus to the last touched display otherwise).
                presentation.getWindow().addFlags(WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                FrameLayout box = new FrameLayout(presentation.getContext());
                box.setBackgroundColor(0xFF000000);
                if (ds) box.addView(gameLow, new FrameLayout.LayoutParams(-1, -1));
                else { ((ViewGroup) web.getParent()).removeView(web); box.addView(web, new FrameLayout.LayoutParams(-1, -1)); }
                presentation.setContentView(box);
                presentation.show();
                presDs = ds;
                immersive(presentation.getWindow().getDecorView());
            } catch (Exception e) {
                presentation = null; presDs = false;
                if (gameLow.getParent() != null) ((ViewGroup) gameLow.getParent()).removeView(gameLow);
                if (web.getParent() == null) linkPane.addView(web, new FrameLayout.LayoutParams(-1, -1));
            }
        }
        game.setMode(!ds ? GameView.SINGLE : presDs ? GameView.DS_TOP
            : dsLayout == 1 ? GameView.DS_STACKED : dsLayout == 2 ? GameView.DS_SIDE : GameView.DS_AUTO);
        Emu e = emu; if (e != null) e.view2 = presDs ? gameLow : null;
        arrange();
    }

    /** The page's window hands any key or stick input it receives straight back to the game. */
    final class LinkPresentation extends Presentation {
        LinkPresentation(Context c, Display d) { super(c, d); }
        @Override public boolean dispatchKeyEvent(KeyEvent e) { return LinkActivity.this.dispatchKeyEvent(e); }
        @Override public boolean dispatchGenericMotionEvent(MotionEvent e) {
            return (e.getSource() & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK
                    ? LinkActivity.this.dispatchGenericMotionEvent(e) : super.dispatchGenericMotionEvent(e);
        }
    }

    // ------------------------------------------------------------------ the emulator
    void startEmu() {
        if (!go || emu != null || romState != 2) return;
        updatePresentation();                                 // a DS game takes the second screen, any other gives it to the page
        File saves = new File(getFilesDir(), "saves"), states = statesDir();
        saves.mkdirs(); states.mkdirs();
        final android.content.Context app = getApplicationContext();
        final String name = libName;
        emu = new Emu(game, new Emu.Host() {
            public void osd(String s) { game.showOsd(s); }
            // the one app: each new battery save and state is copied to the save folder, if one is chosen
            public void saved() { if (Pack.library) Folders.pushSave(app, name); }
            public void stateSaved(int slot) { if (Pack.library) Folders.pushState(app, name, slot); }
        }, Pack.system(gameId), romFile.getAbsolutePath(), sysDir(Pack.system(gameId)), saves.getAbsolutePath(), states.getAbsolutePath());
        if (Pack.system(gameId) == Sys.WII) Native.setWiimote(pack != null ? pack.wiimote : Rom.wiimoteOf(libFacts.code));   // before the Emu thread loads the game
        emu.cheats = Pack.library ? Cheats.active(prefs, libName) : prefs.getString("cheats", "");
        emu.ffMusic = ffMusic;
        emu.fastRuns = ffSpeed;
        emu.view2 = presDs ? gameLow : null;
        emu.start();
        unpause();
    }
    void unpause() { Emu e = emu; if (e != null && !menuOpen) e.setPaused(false); }
    File romFileFor(int g) { return new File(getFilesDir(), Pack.filePrefix + g + Pack.system(g).ext); }
    /** The core's system folder: for PS1 files/bios, where a BIOS file the user added is kept (Bios); for the PSP files/psp,
     *  whose PPSSPP folder gets the files PPSSPP reads at start (assets/psp: its compat.ini and the app's own dialog font);
     *  for the GameCube files/gc, whose dolphin-emu/Sys gets Dolphin's files (assets/gc/sys.zip), once per app version. */
    String sysDir(Sys s) {
        File d = s == Sys.PSX ? Bios.dir(this) : s == Sys.PSP ? new File(getFilesDir(), "psp") : s.dolphin() ? new File(getFilesDir(), "gc") : getFilesDir();
        d.mkdirs();
        if (s == Sys.PSP) copyAssets("psp", new File(d, "PPSSPP"));
        if (s.dolphin()) unzipAsset("gc/sys.zip", new File(d, "dolphin-emu/Sys"));   // GameCube and Wii share one Dolphin folder
        return d.getAbsolutePath();
    }
    /** Unpacks the zip asset from into the folder to, unless this install of the app already did (to/.version holds
     *  the version and the install time, so a test build reinstalled under the same version unpacks again). */
    void unzipAsset(String from, File to) {
        File stamp = new File(to, ".version");
        long t = 0;
        try { t = getPackageManager().getPackageInfo(getPackageName(), 0).lastUpdateTime; } catch (Exception ignored) { }
        String v = appCode(this) + ":" + t;
        try { if (v.equals(new String(Packs.readAll(new java.io.FileInputStream(stamp), 64), "UTF-8"))) return; } catch (Exception ignored) { }
        to.mkdirs();
        byte[] buf = new byte[65536];
        try (java.util.zip.ZipInputStream z = new java.util.zip.ZipInputStream(getAssets().open(from))) {
            String root = to.getCanonicalPath() + File.separator;
            for (java.util.zip.ZipEntry e; (e = z.getNextEntry()) != null; ) {
                File f = new File(to, e.getName());
                if (!f.getCanonicalPath().startsWith(root)) continue;            // only inside the folder
                if (e.isDirectory()) { f.mkdirs(); continue; }
                f.getParentFile().mkdirs();
                try (java.io.FileOutputStream out = new java.io.FileOutputStream(f)) { for (int r; (r = z.read(buf)) > 0; ) out.write(buf, 0, r); }
            }
            try (java.io.FileOutputStream out = new java.io.FileOutputStream(stamp)) { out.write(v.getBytes("UTF-8")); }
        } catch (java.io.IOException e) { android.util.Log.w("mmxdual", "unpacking assets/" + from + ": " + e); }
    }
    void copyAssets(String from, File to) {
        to.mkdirs();
        try {
            String[] names = getAssets().list(from);
            if (names == null) return;
            byte[] buf = new byte[65536];
            for (String n : names) {
                File f = new File(to, n), tmp = new File(to, n + ".tmp");
                try (java.io.InputStream in = getAssets().open(from + "/" + n); java.io.FileOutputStream out = new java.io.FileOutputStream(tmp)) {
                    for (int r; (r = in.read(buf)) > 0; ) out.write(buf, 0, r);
                }
                if (!tmp.renameTo(f)) tmp.delete();
            }
        } catch (java.io.IOException e) { android.util.Log.w("mmxdual", "copying assets/" + from + ": " + e); }
    }
    File statesDir() { return Pack.library ? Folders.statesDir(this, libName) : new File(new File(getFilesDir(), "states"), Pack.filePrefix + gameId); }
    File stateFile(int slot) { return new File(statesDir(), "slot" + slot + ".state"); }
    /** CONTINUE on the start screen, or START / A on the controller. */
    void begin() {
        if (go) return;
        go = true;
        startEmu();
        unpause();
    }

    // ------------------------------------------------------------------ input
    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        if (moving) return super.dispatchKeyEvent(e);
        int code = e.getKeyCode();
        if (code == KeyEvent.KEYCODE_VOLUME_UP || code == KeyEvent.KEYCODE_VOLUME_DOWN || code == KeyEvent.KEYCODE_VOLUME_MUTE
            || code == KeyEvent.KEYCODE_BACK) return super.dispatchKeyEvent(e);
        boolean down = e.getAction() == KeyEvent.ACTION_DOWN, first = e.getRepeatCount() == 0;
        if (checklist) {                                   // no game: the D-pad scrolls the page, B goes back to the library
            if (code == KeyEvent.KEYCODE_BUTTON_B) { if (down && first) finish(); return true; }
            int dy = code == KeyEvent.KEYCODE_DPAD_UP ? -1 : code == KeyEvent.KEYCODE_DPAD_DOWN ? 1 : 0;
            if (dy != 0 && down) js("(function(){var s=document.querySelector('section.page.on');if(s)s.scrollBy(0," + dy * dp(120) + ");})()");
            return true;
        }
        if (!go) {                                         // the start screen: START or A continues
            if (down && first && romState == 2 && (code == KeyEvent.KEYCODE_BUTTON_START || code == KeyEvent.KEYCODE_BUTTON_A
                || code == KeyEvent.KEYCODE_ENTER)) begin();
            return true;
        }
        int bit = 0;
        // by position: Android's A is the lower face button, the SNES's B. The Genesis is always by position: its A, B and C
        // are the left, lower and right buttons (RetroPad Y, B and A in clownmdemu), whatever the pad's labels say.
        boolean lab = labelButtons && Pack.system(gameId) != Sys.MD && Pack.system(gameId) != Sys.PSX;   // PS1 shapes: by position too
        boolean psx = Pack.system(gameId).triggers();   // L2 / R2: PS1, N64 (Z, R), GameCube (L, R)
        switch (code) {
            case KeyEvent.KEYCODE_BUTTON_A: bit = lab ? A : B; break;
            case KeyEvent.KEYCODE_BUTTON_B: bit = lab ? B : A; break;
            case KeyEvent.KEYCODE_BUTTON_X: bit = lab ? X : Y; break;
            case KeyEvent.KEYCODE_BUTTON_Y: bit = lab ? Y : X; break;
            case KeyEvent.KEYCODE_DPAD_UP: bit = UP; break;
            case KeyEvent.KEYCODE_DPAD_DOWN: bit = DOWN; break;
            case KeyEvent.KEYCODE_DPAD_LEFT: bit = LEFT; break;
            case KeyEvent.KEYCODE_DPAD_RIGHT: bit = RIGHT; break;
            case KeyEvent.KEYCODE_BUTTON_L1: bit = L; break;
            case KeyEvent.KEYCODE_BUTTON_R1: bit = R; break;
            case KeyEvent.KEYCODE_BUTTON_L2: if (!psx) return super.dispatchKeyEvent(e); bit = L2; break;   // only the PS1, N64 and GameCube have them
            case KeyEvent.KEYCODE_BUTTON_R2: if (!psx) return super.dispatchKeyEvent(e); bit = R2; break;
            case KeyEvent.KEYCODE_BUTTON_SELECT: case KeyEvent.KEYCODE_SHIFT_RIGHT: bit = SELECT; break;
            case KeyEvent.KEYCODE_BUTTON_START: case KeyEvent.KEYCODE_ENTER: bit = START; break;
            case KeyEvent.KEYCODE_BUTTON_THUMBL: case KeyEvent.KEYCODE_TAB:
                if (Pack.system(gameId) == Sys.WII && code == KeyEvent.KEYCODE_BUTTON_THUMBL) { bit = L3; break; }   // Wii: held with the right stick, swings the remote
                if (down && first) toggleFast(); return true;
            case KeyEvent.KEYCODE_BUTTON_THUMBR:                // R3: open or close the page in swipe mode
                if (down && first && drawerOn) slideDrawer(drawerX <= -drawerW / 2f);
                return true;
            default: return super.dispatchKeyEvent(e);
        }
        if (down) keys |= bit; else keys &= ~bit;
        if (emu != null) emu.keyBits = keys;
        return true;
    }

    @Override public boolean dispatchGenericMotionEvent(MotionEvent e) {
        if (moving) return super.dispatchGenericMotionEvent(e);
        if ((e.getSource() & InputDevice.SOURCE_JOYSTICK) != InputDevice.SOURCE_JOYSTICK || e.getAction() != MotionEvent.ACTION_MOVE)
            return super.dispatchGenericMotionEvent(e);
        float x = e.getAxisValue(MotionEvent.AXIS_HAT_X), y = e.getAxisValue(MotionEvent.AXIS_HAT_Y);
        float sx = e.getAxisValue(MotionEvent.AXIS_X), sy = e.getAxisValue(MotionEvent.AXIS_Y);
        Sys gs = Pack.system(gameId);
        if (gs.sticks()) {                                    // the sticks go to the game as they are; only the hat is the d-pad
            try {
                Native.setAnalog(Math.round(sx * 0x7FFF), Math.round(sy * 0x7FFF),
                    Math.round(e.getAxisValue(MotionEvent.AXIS_Z) * 0x7FFF), Math.round(e.getAxisValue(MotionEvent.AXIS_RZ) * 0x7FFF));
            } catch (Throwable ignored) { }
        } else {
            if (Math.abs(sx) > Math.abs(x)) x = sx;
            if (Math.abs(sy) > Math.abs(y)) y = sy;
        }
        int b = 0;
        if (x < -0.5f) b |= LEFT; else if (x > 0.5f) b |= RIGHT;
        if (y < -0.5f) b |= UP; else if (y > 0.5f) b |= DOWN;
        if (gs.triggers()) {                                  // analog triggers as L2 / R2
            if (Math.max(e.getAxisValue(MotionEvent.AXIS_LTRIGGER), e.getAxisValue(MotionEvent.AXIS_BRAKE)) > 0.5f) b |= L2;
            if (Math.max(e.getAxisValue(MotionEvent.AXIS_RTRIGGER), e.getAxisValue(MotionEvent.AXIS_GAS)) > 0.5f) b |= R2;
        }
        if (emu != null) emu.axisBits = b;
        return true;
    }

    /** Fast-forward, from the page's button or L3: several frames per refresh; the music keeps its speed, or is muted (a setting). */
    boolean toggleFast() {
        if (emu == null) return false;
        emu.fastRuns = ffSpeed;
        emu.fast = !emu.fast;
        game.showOsd(emu.fast ? "FAST FORWARD" : "NORMAL SPEED");
        return emu.fast;
    }

    // ------------------------------------------------------------------ the player's ROM
    void checkRom() {
        if (Pack.library) { romState = romFile.isFile() ? 2 : 0; return; }
        try {
            if (gameId == 0 || !romFile.exists()) { romState = 0; return; }
            romState = Rom.identify(romFile) == gameId ? 2 : 1;
            romName = prefs.getString("romName", "");
        } catch (Exception e) { romState = 0; }
    }
    void pickRom() {
        if (Pack.library) { finish(); return; }              // the one app: back to the library
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        try { startActivityForResult(i, PICK_ROM); } catch (Exception e) { }
    }
    /** Copies the battery saves and states of all the pack's games into the chosen folder (Folders.export), off the UI thread,
     *  after the running game's battery save is written out. Tells the page how it went (exportDone in assets/shell.js). */
    void exportTo(final Uri tree) {
        if (tree == null) { js("exportDone('No folder chosen: nothing was copied.')"); return; }
        js("exportDone('Copying...')");
        final Emu e = emu;
        new Thread(new Runnable() { public void run() {
            if (e != null) try { e.flush(); Thread.sleep(500); } catch (Exception ignored) { }   // flush runs on the emulator's thread
            int n = Folders.export(LinkActivity.this, tree, Pack.id.isEmpty() ? Pack.filePrefix : Pack.id, Pack.filePrefix, Pack.ids);
            String t = n < 0 ? "Could not write to that folder." : n == 0 ? "No saves or states to copy yet."
                : "Copied the saves of " + n + (n == 1 ? " game." : " games.") + " Choose this folder as the save folder in the new app.";
            js("exportDone(" + org.json.JSONObject.quote(t) + ")");
        } }).start();
    }
    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == PICK_CHT && res == RESULT_OK && data != null && data.getData() != null && Pack.library) { loadCheatFile(data.getData()); return; }
        if (req == PICK_EXPORT) { exportTo(res == RESULT_OK && data != null ? data.getData() : null); return; }
        if (req != PICK_ROM || res != RESULT_OK || data == null || data.getData() == null) return;
        final Uri uri = data.getData();
        new Thread(new Runnable() { public void run() {
            String name = "rom";
            long size = -1;
            Cursor c = null;
            try {
                c = getContentResolver().query(uri, new String[] { OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE }, null, null, null);
                if (c != null && c.moveToFirst()) {
                    if (c.getString(0) != null) name = c.getString(0);
                    if (!c.isNull(1)) size = c.getLong(1);
                }
            } catch (Exception e) { } finally { if (c != null) c.close(); }
            File tmp = new File(getFilesDir(), "rom.tmp");
            importPct = 0;
            try {
                // Streamed to rom.tmp (no copy in memory): the start kept for Rom.identify, a CRC32 of all but the first
                // 16 bytes for NES. When the size is known and the start already says it's none of the pack's games
                // (and not an NES file, which needs its CRC), the copy stops there.
                byte[] head = new byte[Rom.HEAD], buf = new byte[1 << 16];
                int hn = 0, r; long total = 0; boolean tooBig = false, stopped = false;
                java.util.zip.CRC32 crc = new java.util.zip.CRC32();
                InputStream in = getContentResolver().openInputStream(uri);
                OutputStream out = new FileOutputStream(tmp);
                try {
                    while ((r = in.read(buf)) > 0) {
                        if (hn < head.length) { int k = Math.min(r, head.length - hn); System.arraycopy(buf, 0, head, hn, k); hn += k; }
                        int from = (int) Math.max(0, Math.min(r, 16 - total));
                        crc.update(buf, from, r - from);
                        out.write(buf, 0, r); total += r;
                        if (total > Sys.MAX_ROM) { tooBig = true; break; }
                        if (size > 0) importPct = (int) Math.min(99, total * 100 / size);
                        if (size > 0 && (hn == head.length || total == size) && !Rom.isNes(head, hn) && Rom.identify(head, hn, size, 0) == 0) { stopped = true; break; }
                    }
                } finally { in.close(); out.close(); }
                int g = tooBig || stopped ? 0 : Rom.identify(head, hn, total, crc.getValue());
                if (g > 0 && total > Pack.system(g).maxRom) g = 0;
                if (g > 0) {                                              // only keep the pack's games
                    stopEmu();
                    int skip = Rom.copierSkip(head, hn, total);          // a SNES copier header is dropped
                    if (skip > 0) {
                        File t2 = new File(getFilesDir(), "rom.tmp2");
                        InputStream i2 = new java.io.FileInputStream(tmp); OutputStream o2 = new FileOutputStream(t2);
                        try { long left = skip; while (left > 0) left -= i2.skip(left); while ((r = i2.read(buf)) > 0) o2.write(buf, 0, r); }
                        finally { i2.close(); o2.close(); }
                        tmp.delete(); t2.renameTo(tmp);
                    }
                    gameId = g; romFile = romFileFor(g);
                    tmp.renameTo(romFile);
                    prefs.edit().putString("romName", name).putInt("game", g).apply();
                    romName = name; romState = 2; go = true;                    // just chosen: no second tap
                } else if (romState != 2) romState = 1;                         // a good ROM already kept stays
            } catch (Exception e) { if (romState != 2) romState = 1; }
            finally { tmp.delete(); importPct = -1; }
            ui.post(new Runnable() { public void run() { startEmu(); unpause(); } });
            js("window.onRom&&onRom()");
        } }, "rom-pick").start();
    }

    String problem() {
        if (checklist) return "";                           // nothing to wait for: the page is all there is
        if (importPct >= 0) return "importing";
        if (romState == 0) return "norom";
        if (romState == 1) return "badrom";
        if (!go) return "start";
        Emu e = emu;
        if (e != null && !e.error.isEmpty()) return "error";
        return e != null && e.started ? "" : "loading";
    }

    static final int MEM_PAGE = 4096, ROM_ALL = 32 << 20;

    /** window.Native for the page. */
    /** The sliding page's edge tab and the shade behind it, in the theme's colours (Themes). */
    void themeEdge() {
        String t = Themes.get(this);
        GradientDrawable hd = new GradientDrawable(); hd.setColor(Themes.handle(t)); hd.setCornerRadius(dp(3));
        handle.setBackground(hd);
        scrim.setBackgroundColor(Themes.scrim(t));
    }

    final class Bridge {
        @JavascriptInterface public String version() { return VERSION; }
        @JavascriptInterface public String problem() { return LinkActivity.this.problem(); }
        /** The page's start screen came up (true) or went away: in swipe mode it opens, then closes again once the game runs. */
        @JavascriptInterface public void cover(final boolean on) {
            ui.post(new Runnable() { public void run() { coverOn = on; if (drawerOn) slideDrawer(on); } });
        }
        @JavascriptInterface public void begin() { ui.post(new Runnable() { public void run() { LinkActivity.this.begin(); } }); }
        @JavascriptInterface public String romName() { return romName; }
        /** A per-series app only: choose a folder and copy every game's saves into it for the franchise app (exportTo). */
        @JavascriptInterface public void exportSaves() {
            if (Pack.library) return;
            ui.post(new Runnable() { public void run() {
                try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE), PICK_EXPORT); }
                catch (Exception e) { js("exportDone('This device has no folder picker.')"); }
            } });
        }
        @JavascriptInterface public int game() { return gameId; }
        /** The loaded game's system ("snes", "nes", "gba"), its name for people, and the size of its address space for mem(). */
        @JavascriptInterface public String system() { return Pack.system(gameId).name; }
        @JavascriptInterface public String systemLabel() { return Pack.system(gameId).label; }
        @JavascriptInterface public int memSize() { return Pack.system(gameId).space; }
        @JavascriptInterface public int importProgress() { return importPct; }
        @JavascriptInterface public void pickRom() { ui.post(new Runnable() { public void run() { LinkActivity.this.pickRom(); } }); }
        /** "5a4:4,5ac:1" (hex offset into the system's address space, decimal length) -> hex of those bytes, "" until the game is running. */
        @JavascriptInterface public String mem(String spec) {
            Emu e = emu;
            if (e == null || !e.started) return "";
            StringBuilder o = new StringBuilder();
            try {
                synchronized (e.ram) {
                    for (String part : spec.split(",")) {
                        int colon = part.indexOf(':');
                        int off = Integer.parseInt(colon < 0 ? part : part.substring(0, colon), 16);
                        int n = colon < 0 ? 1 : Integer.parseInt(part.substring(colon + 1));
                        for (int i = 0; i < n && off + i >= 0 && off + i < e.ram.length && o.length() < 0x100000; i++) {
                            int v = e.ram[off + i] & 255;
                            o.append(Character.forDigit(v >> 4, 16)).append(Character.forDigit(v & 15, 16));
                        }
                    }
                }
            } catch (NumberFormatException x) { return ""; }
            return o.toString();
        }
        /** Hex of video RAM (0 - FFFF) and palette (10000 - 101FF) from the same moment as mem(). */
        @JavascriptInterface public String video(int off, int len) {
            Emu e = emu;
            if (e == null || !e.started || off < 0 || len <= 0 || off + len > e.video.length) return "";
            char[] o = new char[len * 2];
            synchronized (e.ram) {
                for (int i = 0; i < len; i++) { int v = e.video[off + i] & 255; o[2 * i] = Character.forDigit(v >> 4, 16); o[2 * i + 1] = Character.forDigit(v & 15, 16); }
            }
            return new String(o);
        }
        @JavascriptInterface public String rom(int off, int len) {
            if (romState != 2 || off < 0 || len <= 0 || len > 0x40000) return "";
            try {
                RandomAccessFile f = new RandomAccessFile(romFile, "r");
                try {
                    if (off >= f.length()) return "";
                    byte[] b = new byte[(int) Math.min(len, f.length() - off)];
                    f.seek(off); f.readFully(b);
                    return Base64.encodeToString(b, Base64.NO_WRAP);
                } finally { f.close(); }
            } catch (Exception e) { return ""; }
        }
        /** Saves all of work RAM to a file the player can pull off the device (for working out more addresses). */
        /** Writes work RAM, video RAM, palette and screen settings to one file, in Downloads where the system allows it
         *  without any permission (Android 10+). Returns a description of where it went, "" on failure. */
        @JavascriptInterface public String dumpRam() {
            Emu e = emu;
            if (e == null || !e.started) return "";
            byte[] ram, video;
            synchronized (e.ram) { ram = e.ram.clone(); video = e.video.clone(); }
            String name = Pack.agent.toLowerCase() + "-dump-" + System.currentTimeMillis() + ".bin";
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                    v.put(MediaStore.MediaColumns.MIME_TYPE, "application/octet-stream");
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    OutputStream out = getContentResolver().openOutputStream(u);
                    out.write(ram); out.write(video); out.close();
                    return "Downloads/" + name;
                }
                File f = new File(getExternalFilesDir(null), name);
                FileOutputStream out = new FileOutputStream(f);
                out.write(ram); out.write(video); out.close();
                return f.getAbsolutePath();
            } catch (Exception x) { return ""; }
        }
        // ---- RetroAchievements ----
        @JavascriptInterface public String raStatus() {
            try {
                String st = Native.raStatus();
                if (st.contains("\"login\":2")) {      // signed in: keep the token for next launch
                    String t = Native.raToken();
                    if (!t.isEmpty() && !t.equals(prefs.getString("raToken", ""))) prefs.edit().putString("raToken", t).apply();
                }
                return st;
            } catch (Throwable t) { return "{\"login\":0,\"lerr\":\"RA unavailable\",\"game\":0}"; }
        }
        @JavascriptInterface public void raLogin(String user, String pass) {
            try { user = user.trim(); prefs.edit().putString("raUser", user).remove("raToken").apply(); Native.raLogin(user, pass, false); } catch (Throwable ignored) { }
        }
        @JavascriptInterface public void raLogout() {
            try { Native.raLogout(); } catch (Throwable ignored) { }
            prefs.edit().remove("raToken").remove("raUser").apply();
        }
        /** The sign-in form is a real Android dialog: the page's own text fields never raised the keyboard on the handheld. */
        @JavascriptInterface public void raPrompt() { ui.post(new Runnable() { public void run() { LinkActivity.this.raPrompt(); } }); }
        @JavascriptInterface public String raUser() { return prefs.getString("raUser", ""); }
        @JavascriptInterface public String raList() { try { return Native.raList(); } catch (Throwable t) { return "[]"; } }
        @JavascriptInterface public String raPoll() { try { return Native.raPoll(); } catch (Throwable t) { return ""; } }
        /** The cheat codes switched on, space separated. */
        @JavascriptInterface public String cheats() { return prefs.getString("cheats", ""); }
        @JavascriptInterface public void setCheats(String codes) {
            if (codes == null || codes.length() > 4000 || !codes.matches("[0-9A-Fa-f +\\-]*")) return;
            prefs.edit().putString("cheats", codes).apply();
            Emu e = emu;
            if (e != null) e.setCheats(codes);
        }
        /** Opens/closes the states screen; the game is paused while it is open and held keys are released. */
        @JavascriptInterface public void stateMenu(final boolean open) {
            ui.post(new Runnable() { public void run() {
                menuOpen = open; Emu e = emu;
                if (open) { keys = 0; if (e != null) { e.keyBits = 0; e.setPaused(true); } } else unpause();
            } });
        }
        /** Modified time (ms) of each state slot, 0 for an empty one: "t1,t2,t3". */
        @JavascriptInterface public String slots() {
            StringBuilder b = new StringBuilder();
            for (int i = 1; i <= SLOTS; i++) { File f = stateFile(i); b.append(i > 1 ? "," : "").append(f.isFile() && f.length() > 0 ? f.lastModified() : 0); }
            return b.toString();
        }
        @JavascriptInterface public void saveSlot(int n) { Emu e = emu; if (e != null && n >= 1 && n <= SLOTS) e.saveState(n); }
        @JavascriptInterface public void loadSlot(int n) { Emu e = emu; if (e != null && n >= 1 && n <= SLOTS && stateFile(n).isFile()) e.loadState(n); }
        @JavascriptInterface public boolean ambient() { return ambient; }
        /** The page's theme (Themes), the same in the library; the page applies it, the edge tab and shade follow here. */
        @JavascriptInterface public String theme() { return Themes.get(LinkActivity.this); }
        @JavascriptInterface public String themes() { return Themes.list(); }
        @JavascriptInterface public void setTheme(String t) {
            Themes.set(LinkActivity.this, t);
            ui.post(new Runnable() { public void run() { themeEdge(); } });
        }
        @JavascriptInterface public int split() { return split; }
        @JavascriptInterface public void setSplit(int v) { split = Math.max(0, Math.min(3, v)); prefs.edit().putInt("split", split).apply(); ui.post(new Runnable() { public void run() { arrange(); } }); }
        @JavascriptInterface public void setAmbient(final boolean v) { ambient = v; prefs.edit().putBoolean("ambient", v).apply(); ui.post(new Runnable() { public void run() { game.setAmbient(v); } }); }
        @JavascriptInterface public int filter() { return filter; }
        @JavascriptInterface public void setFilter(final int v) { filter = v; prefs.edit().putInt("filter", v).apply(); ui.post(new Runnable() { public void run() { game.setFilter(v); gameLow.setFilter(v); } }); }
        /** A DS game is loaded (both screens are the game's). */
        @JavascriptInterface public boolean ds() { return dsGame(); }
        @JavascriptInterface public int dsLayout() { return dsLayout; }
        /** A multi-disc game's discs: {"in":index,"list":[names]}, or "" for one disc. */
        @JavascriptInterface public String discs() { Emu e = emu; return e != null && e.started ? e.discs : ""; }
        @JavascriptInterface public void setDisc(int i) { Emu e = emu; if (e != null && e.started && i >= 0 && i < 16) e.setDisc(i); }
        @JavascriptInterface public void setDsLayout(int v) {
            dsLayout = Math.max(0, Math.min(2, v)); prefs.edit().putInt("dsLayout", dsLayout).apply();
            ui.post(new Runnable() { public void run() { updatePresentation(); } });
        }
        @JavascriptInterface public boolean labelButtons() { return labelButtons; }
        @JavascriptInterface public void setLabelButtons(boolean v) { labelButtons = v; prefs.edit().putBoolean("labelButtons", v).apply(); }
        @JavascriptInterface public String diag() {
            Emu e = emu;
            String screens = "";
            try { screens = screensReport(); } catch (Exception x) { }
            return "built-in " + (e == null ? "core" : CORES.get(e.sys.name)) + (e == null ? ", not started" : ", frames " + e.frames) + (e != null && !e.error.isEmpty() ? " | " + e.error : "") + screens;
        }
        @JavascriptInterface public int ffSpeed() { return ffSpeed; }
        @JavascriptInterface public void setFfSpeed(int v) {
            ffSpeed = Math.max(2, Math.min(8, v)); prefs.edit().putInt("ffSpeed", ffSpeed).apply();
            Emu e = emu; if (e != null) e.fastRuns = ffSpeed;
        }
        @JavascriptInterface public boolean ffMusic() { return ffMusic; }
        @JavascriptInterface public void setFfMusic(boolean v) {
            ffMusic = v; prefs.edit().putBoolean("ffMusic", v).apply();
            Emu e = emu; if (e != null) e.ffMusic = v;
        }
        /** The picture saved with a state slot, as base64 PNG; "" if there is none. */
        @JavascriptInterface public String slotImage(int n) {
            if (n < 1 || n > SLOTS) return "";
            File f = new File(statesDir(), "slot" + n + ".png");
            if (!f.isFile() || f.length() > (1 << 20)) return "";
            try {
                RandomAccessFile in = new RandomAccessFile(f, "r");
                try { byte[] b = new byte[(int) in.length()]; in.readFully(b); return Base64.encodeToString(b, Base64.NO_WRAP); }
                finally { in.close(); }
            } catch (Exception e) { return ""; }
        }
        /** "bad:hex;1f4:hex": one-shot writes into the address space (hex offset : hex bytes). False if nothing was written. */
        @JavascriptInterface public boolean poke(String spec) {
            Emu e = emu;
            if (e == null || !e.started || spec == null || spec.length() > 8000 || !spec.matches("[0-9a-f:;]+")) return false;
            String[] parts = spec.split(";");
            int[] offs = new int[parts.length];
            byte[][] data = new byte[parts.length][];
            try {
                for (int i = 0; i < parts.length; i++) {
                    String[] kv = parts[i].split(":");
                    if (kv.length != 2 || (kv[1].length() & 1) != 0) return false;
                    offs[i] = Integer.parseInt(kv[0], 16);
                    int len = kv[1].length() / 2;
                    if (len < 1 || len > 256 || offs[i] < 0 || offs[i] + len > e.ram.length) return false;
                    data[i] = new byte[len];
                    for (int k = 0; k < len; k++) data[i][k] = (byte) Integer.parseInt(kv[1].substring(2 * k, 2 * k + 2), 16);
                }
            } catch (NumberFormatException x) { return false; }
            e.poke(offs, data);
            return true;
        }
        // ---- the one app ----
        /** This is the one app: games come from the library, and the settings have CHEATS and LIBRARY. */
        @JavascriptInterface public boolean library() { return Pack.library; }
        /** A checklist game is open: no emulator, so the page hides STATES, FF, achievements, cheats and the screen settings. */
        @JavascriptInterface public boolean checklist() { return checklist; }
        /** The app's name ("Retro Companions", "Mega Man Companion" ...). */
        @JavascriptInterface public String appName() { return Pack.name; }
        /** The loaded game for the GAME page: {"file", "name", "system", "label"} and Rom.Facts ("crc", "serial", "code", "header" ...). */
        @JavascriptInterface public String gameInfo() {
            try {
                if (checklist) return new org.json.JSONObject().put("file", romName).put("name", libName).put("system", "checklist")
                    .put("label", listLabel).put("checklist", true).toString();
                return libFacts.json().put("file", romName).put("name", libName)
                    .put("system", Pack.system(gameId).name).put("label", Pack.system(gameId).label).toString();
            } catch (Exception e) { return "{}"; }
        }
        /** With no pack for the game: a pack in the (kept copy of the) catalog that plays it, {"id", "name", "version",
         *  "size", "writes", "about"}, or "". */
        @JavascriptInterface public String packOffer() {
            if (!Pack.library || pack != null) return "";
            Catalog.Entry e = Catalog.offer(LinkActivity.this, Pack.libSys, libFacts);
            if (e == null) return "";
            try {
                return new org.json.JSONObject().put("id", e.id).put("name", e.name).put("version", e.version).put("size", e.size)
                    .put("writes", e.writes).put("about", e.about).toString();
            } catch (Exception x) { return ""; }
        }
        /** Downloads the offered pack; once it is in place, the page starts again with it. */
        @JavascriptInterface public void packInstall() {
            if (!Pack.library || pack != null || packGetting) return;
            final Catalog.Entry e = Catalog.offer(LinkActivity.this, Pack.libSys, libFacts);
            if (e == null) return;
            packGetting = true; packGetError = "";
            new Thread(new Runnable() { public void run() {
                String err = Catalog.download(LinkActivity.this, e);
                final Packs.Info p = err == null ? Packs.find(LinkActivity.this, Pack.libSys, libFacts) : null;
                if (err == null && p == null) err = "the pack doesn't list this game";
                packGetError = err == null ? "" : err;
                packGetting = false;
                if (p != null) ui.post(new Runnable() { public void run() {
                    pack = p; gameId = p.game;
                    web.loadUrl(ORIGIN + "/app/index.html");
                    if (p.writes && Packs.writeAllowed(LinkActivity.this, p.id) == null) askWrites();
                } });
            } }, "pack").start();
        }
        /** "working", "" (idle or done), or why the download failed. */
        @JavascriptInterface public String packInstallState() { return packGetting ? "working" : packGetError; }
        /** This game's cheats: [{"d": description, "c": code, "on": true}]. */
        @JavascriptInterface public String cheatList() { return Pack.library ? Cheats.list(prefs, libName).toString() : "[]"; }
        @JavascriptInterface public void cheatSwitch(int i, boolean on) { if (Pack.library) { Cheats.setOn(prefs, libName, i, on); applyCheats(); } }
        /** The game's cheat file: {"label", "src", "list": [{"d", "c", "ok", "why", "on"}]}, or "null". */
        @JavascriptInterface public String cheatFile() { return Pack.library ? Cheats.fileJson(prefs, libName) : "null"; }
        /** Where a cheat file is found by itself: "cheats/NAME.cht in the ROM folder". */
        @JavascriptInterface public String cheatFileHint() { return "cheats/" + romTitle() + ".cht"; }
        @JavascriptInterface public void cheatFileSwitch(int i, boolean on) { if (Pack.library) { Cheats.fileSwitch(prefs, libName, i, on); applyCheats(); } }
        @JavascriptInterface public void cheatFileAllOff() { if (Pack.library) { Cheats.fileAllOff(prefs, libName); applyCheats(); } }
        @JavascriptInterface public void cheatFileRemove() { if (Pack.library) { Cheats.removeFile(prefs, libName); applyCheats(); } }
        @JavascriptInterface public void cheatFilePick() { if (Pack.library) ui.post(new Runnable() { public void run() { pickCheatFile(); } }); }
        @JavascriptInterface public void cheatRemove(int i) { if (Pack.library) { Cheats.remove(prefs, libName, i); applyCheats(); } }
        /** A dialog to type a code (the page's own text fields don't raise the keyboard on the handhelds). */
        @JavascriptInterface public void cheatPrompt() { ui.post(new Runnable() { public void run() { LinkActivity.this.cheatPrompt(); } }); }
        // ---- the one app's companion pack: what the page's pack host (packhost.js) hands the pack, and nothing more ----
        /** The pack for this game: {"id", "name", "version", "game", "tickHz", "writes", "writeOk", "scripts": [...], "style", "system"}, or "" for none. */
        @JavascriptInterface public String packInfo() {
            Packs.Info p = pack;
            if (p == null) return "";
            try {
                Boolean ok = Packs.writeAllowed(LinkActivity.this, p.id);
                return new org.json.JSONObject().put("id", p.id).put("name", p.name).put("version", p.version).put("game", p.game)
                    .put("tickHz", p.tickHz).put("writes", p.writes).put("writeOk", ok != null && ok).put("builtIn", p.builtIn)
                    .put("scripts", new org.json.JSONArray(p.scripts)).put("style", p.style).put("system", checklist ? "checklist" : Pack.libSys.name)
                    .put("romAll", p.romAll).put("romSize", romState == 2 ? romFile.length() : 0).put("space", checklist ? 0 : Pack.libSys.space)
                    .put("checklist", checklist).toString();
            } catch (Exception e) { return ""; }
        }
        /** The pack's own saved settings, as a JSON object of strings. */
        @JavascriptInterface public String packStore() {
            Packs.Info p = pack;
            if (p == null) return "{}";
            org.json.JSONObject o = new org.json.JSONObject();
            try { for (java.util.Map.Entry<String, ?> e : Packs.store(LinkActivity.this, p.id).getAll().entrySet()) o.put(e.getKey(), String.valueOf(e.getValue())); }
            catch (Exception ignored) { }
            return o.toString();
        }
        @JavascriptInterface public void packStorePut(String k, String v) {
            Packs.Info p = pack;
            if (p == null || k == null || k.isEmpty() || k.length() > Packs.STORE_KEY || (v != null && v.length() > Packs.STORE_VALUE)) return;
            SharedPreferences sp = Packs.store(LinkActivity.this, p.id);
            if (v == null) { sp.edit().remove(k).apply(); return; }
            if (!sp.contains(k) && sp.getAll().size() >= Packs.STORE_KEYS) return;
            sp.edit().putString(k, v).apply();
        }
        /** The pack's update() asked for its page: in swipe mode the page slides in (packhost.js allows it once in 10 s). */
        @JavascriptInterface public void openPage() { ui.post(new Runnable() { public void run() { if (drawerOn && pack != null) slideDrawer(true); } }); }
        @JavascriptInterface public void packSetWrites(boolean on) { Packs.Info p = pack; if (p != null && p.writes) Packs.setWriteAllowed(LinkActivity.this, p.id, on); }
        /** One handover per tick: a copy of the system's address space as base64, "" while no game runs. */
        @JavascriptInterface public String memB64() {
            Emu e = emu;
            if (e == null || !e.started) return "";
            byte[] b; synchronized (e.ram) { b = e.ram.clone(); }
            return Base64.encodeToString(b, Base64.NO_WRAP);
        }
        /** For big address spaces (the DS's 4 MB): only the 4 KB pages the pack read last tick, "i,j,k" (at most 256), each
         *  copied in turn, as base64; "" while no game runs. */
        @JavascriptInterface public String memPagesB64(String list) {
            Emu e = emu;
            if (e == null || !e.started || list == null || list.length() > 2400 || !list.matches("[0-9,]*")) return "";
            String[] l = list.isEmpty() ? new String[0] : list.split(",");
            if (l.length > 256) return "";
            byte[] out = new byte[l.length * MEM_PAGE];
            synchronized (e.ram) {
                for (int i = 0; i < l.length; i++) {
                    int pg; try { pg = Integer.parseInt(l[i]); } catch (Exception x) { return ""; }
                    if (pg < 0 || (long) (pg + 1) * MEM_PAGE > e.ram.length) return "";
                    System.arraycopy(e.ram, pg * MEM_PAGE, out, i * MEM_PAGE, MEM_PAGE);
                }
            }
            return Base64.encodeToString(out, Base64.NO_WRAP);
        }
        /** len bytes of the ROM from off (at most 1 MB, inside the first 32 MB), for a pack whose pack.json asks for the whole
         *  ROM ("rom": "all"). */
        @JavascriptInterface public String romPartB64(int off, int len) {
            Packs.Info p = pack;
            if (p == null || !p.romAll || romState != 2 || off < 0 || len <= 0 || len > (1 << 20) || (long) off + len > ROM_ALL) return "";
            try {
                RandomAccessFile f = new RandomAccessFile(romFile, "r");
                try {
                    if (off >= f.length()) return "";
                    byte[] b = new byte[(int) Math.min(len, f.length() - off)]; f.seek(off); f.readFully(b);
                    return Base64.encodeToString(b, Base64.NO_WRAP);
                } finally { f.close(); }
            } catch (Exception e) { return ""; }
        }
        /** The ROM as base64 (the first 4 MB at most), for the pack's rom reads. */
        @JavascriptInterface public String romB64() {
            if (romState != 2) return "";
            try {
                RandomAccessFile f = new RandomAccessFile(romFile, "r");
                try { byte[] b = new byte[(int) Math.min(f.length(), 4 << 20)]; f.readFully(b); return Base64.encodeToString(b, Base64.NO_WRAP); }
                finally { f.close(); }
            } catch (Exception e) { return ""; }
        }
        /** "off:hex;off:hex" from the pack: written only if pack.json says writesMemory and the player allowed it, each
         *  part at most 256 bytes and wholly inside the system's RAM. */
        @JavascriptInterface public boolean packWrite(String spec) {
            Packs.Info p = pack; Emu e = emu;
            Boolean ok = p == null ? null : Packs.writeAllowed(LinkActivity.this, p.id);
            if (p == null || !p.writes || ok == null || !ok || e == null || !e.started || spec == null || spec.length() > 2200
                || !spec.matches("[0-9a-f:;]+")) return false;
            String[] parts = spec.split(";");
            if (parts.length > 8) return false;
            int[] regions = Native.regions(), offs = new int[parts.length];
            byte[][] data = new byte[parts.length][];
            try {
                for (int i = 0; i < parts.length; i++) {
                    String[] kv = parts[i].split(":");
                    if (kv.length != 2 || (kv[1].length() & 1) != 0 || kv[0].length() > 8) return false;
                    int off = Integer.parseInt(kv[0], 16), len = kv[1].length() / 2;
                    boolean in = false;
                    for (int r = 0; r + 1 < regions.length; r += 2) in |= off >= regions[r] && off + len <= regions[r] + regions[r + 1];
                    if (len < 1 || len > 256 || !in) return false;
                    offs[i] = off; data[i] = new byte[len];
                    for (int k = 0; k < len; k++) data[i][k] = (byte) Integer.parseInt(kv[1].substring(2 * k, 2 * k + 2), 16);
                }
            } catch (NumberFormatException x) { return false; }
            e.poke(offs, data);
            return true;
        }
        /** True once a cheat has been used since the game was started (achievements are off until then). */
        @JavascriptInterface public boolean cheated() { Emu e = emu; return e != null && e.cheated; }
        @JavascriptInterface public boolean toggleFastForward() { return LinkActivity.this.toggleFast(); }
        @JavascriptInterface public boolean fastForward() { Emu e = emu; return e != null && e.fast; }
    }
}

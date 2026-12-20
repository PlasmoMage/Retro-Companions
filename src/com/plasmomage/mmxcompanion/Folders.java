package com.plasmomage.mmxcompanion;

import android.content.ContentResolver;
import android.content.Context;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * The one app's folders, all through the Storage Access Framework, which works on Android 7:
 * the ROM folder the library lists, and the save folder that battery saves and save states are copied to, so Syncthing
 * or the like can sync them between devices.
 *
 * The emulator itself only ever sees files in the app's own storage: files/saves/NAME.srm and files/states/NAME/slotN.*
 * (NAME is the ROM's file name without its extension). Before a game starts, pull() brings in whatever is newer in the
 * save folder; after the game writes its battery save or a state, push() copies it out. In the save folder:
 *   NAME.srm                    the battery save (the same file RetroArch's FCEUmm writes)
 *   states/NAME/slotN.state     save state N, with slotN.png (its picture) and slotN.cheated (made while cheating)
 * A per-series app being retired writes its games' saves there as KEY.srm and states/KEY/ (export), KEY being the pack id and
 * the game's number ("mmx-1"); the first time game NAME starts with no saves of its own, pull() takes them (adopt).
 */
final class Folders {
    private Folders() { }

    static final String PREFS = "mmxcompanion", ROM_TREE = "romTree", SAVE_TREE = "saveTree";
    /** Copies to the save folder run one after another, off the emulator and UI threads. */
    private static final ExecutorService OUT = Executors.newSingleThreadExecutor();

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }
    static Uri tree(Context c, String key) {
        String s = prefs(c).getString(key, "");
        return s.isEmpty() ? null : Uri.parse(s);
    }

    /** The app's own copies, which the emulator reads and writes. */
    static File saveDir(Context c) { File d = new File(c.getFilesDir(), "saves"); d.mkdirs(); return d; }
    static File statesDir(Context c, String name) { File d = new File(new File(c.getFilesDir(), "states"), name); d.mkdirs(); return d; }

    /** One entry of a folder. */
    static final class Doc {
        final Uri uri; final String id, name, mime; final long size, modified;
        Doc(Uri tree, String id, String name, String mime, long size, long modified) {
            this.uri = DocumentsContract.buildDocumentUriUsingTree(tree, id);
            this.id = id; this.name = name == null ? "" : name; this.mime = mime == null ? "" : mime; this.size = size; this.modified = modified;
        }
        boolean dir() { return Document.MIME_TYPE_DIR.equals(mime); }
    }

    static String rootId(Uri tree) { return DocumentsContract.getTreeDocumentId(tree); }

    /** The entries of the folder parentId inside tree. Empty if it can't be read (the folder is gone, or access was taken away). */
    static List<Doc> list(Context c, Uri tree, String parentId) {
        List<Doc> out = new ArrayList<Doc>();
        Cursor q = null;
        try {
            q = c.getContentResolver().query(DocumentsContract.buildChildDocumentsUriUsingTree(tree, parentId),
                new String[] { Document.COLUMN_DOCUMENT_ID, Document.COLUMN_DISPLAY_NAME, Document.COLUMN_MIME_TYPE,
                    Document.COLUMN_SIZE, Document.COLUMN_LAST_MODIFIED }, null, null, null);
            while (q != null && q.moveToNext())
                out.add(new Doc(tree, q.getString(0), q.getString(1), q.getString(2), q.isNull(3) ? -1 : q.getLong(3), q.isNull(4) ? 0 : q.getLong(4)));
        } catch (Exception e) {
            android.util.Log.w("Companion", "list " + tree + ": " + e);
        } finally { if (q != null) q.close(); }
        return out;
    }
    static Doc child(List<Doc> l, String name) { for (Doc d : l) if (d.name.equals(name)) return d; return null; }

    /** The folder called name in parentId, made if it isn't there. Null if it can't be. */
    static String subdir(Context c, Uri tree, String parentId, String name) {
        Doc d = child(list(c, tree, parentId), name);
        if (d != null) return d.dir() ? d.id : null;
        try {
            Uri u = DocumentsContract.createDocument(c.getContentResolver(), DocumentsContract.buildDocumentUriUsingTree(tree, parentId), Document.MIME_TYPE_DIR, name);
            return u == null ? null : DocumentsContract.getDocumentId(u);
        } catch (Exception e) { return null; }
    }

    static void copy(InputStream in, OutputStream out) throws java.io.IOException {
        try { byte[] b = new byte[1 << 16]; for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n); }
        finally { in.close(); out.close(); }
    }
    /** Copies a folder entry into the app's storage, keeping its time so the next pull sees them as equal. */
    static boolean fetch(Context c, Doc d, File to) {
        File tmp = new File(to.getPath() + ".part");
        try {
            copy(c.getContentResolver().openInputStream(d.uri), new FileOutputStream(tmp));
            if (!tmp.renameTo(to)) { tmp.delete(); return false; }
            if (d.modified > 0) to.setLastModified(d.modified);
            return true;
        } catch (Exception e) { tmp.delete(); return false; }
    }
    /** Writes a file of the app's into the folder parentId as name, over the entry of that name if there is one. */
    static boolean send(Context c, Uri tree, String parentId, List<Doc> there, File from, String name) {
        ContentResolver cr = c.getContentResolver();
        try {
            Doc d = child(there, name);
            Uri u = d != null ? d.uri : DocumentsContract.createDocument(cr, DocumentsContract.buildDocumentUriUsingTree(tree, parentId),
                name.endsWith(".png") ? "image/png" : "application/octet-stream", name);
            if (u == null) return false;
            copy(new FileInputStream(from), cr.openOutputStream(u, "wt"));   // "wt": some providers don't truncate on "w"
            return true;
        } catch (Exception e) { android.util.Log.w("Companion", "save folder: " + name + ": " + e); return false; }
    }
    static void remove(Context c, List<Doc> there, String name) {
        Doc d = child(there, name);
        if (d != null) try { DocumentsContract.deleteDocument(c.getContentResolver(), d.uri); } catch (Exception ignored) { }
    }

    // ---------------------------------------------------------------- the save folder
    /**
     * Before game NAME starts (not on the UI thread): whichever copy of its battery save and of each state slot is newer,
     * the app's or the save folder's, is copied over the other. Nothing happens without a save folder.
     */
    static void pull(final Context c, final String name, final String key) {
        // on the same queue as the pushes, so one still running from the last game finishes first
        try { OUT.submit(new Runnable() { public void run() { pullNow(c, name, key); } }).get(); } catch (Exception ignored) { }
    }
    private static void pullNow(Context c, String name, String key) {
        Uri tree = tree(c, SAVE_TREE);
        if (tree == null) return;
        String root = rootId(tree);
        List<Doc> top = list(c, tree, root);
        if (key != null && !key.equals(name)) adopt(c, tree, top, name, key);
        File srm = new File(saveDir(c), name + ".srm");
        Doc d = child(top, name + ".srm");
        if (d != null && (!srm.exists() || d.modified > srm.lastModified())) fetch(c, d, srm);
        else if (srm.exists() && (d == null || srm.lastModified() > d.modified)) send(c, tree, root, top, srm, srm.getName());
        String st = subdir(c, tree, root, "states"), mine = st == null ? null : subdir(c, tree, st, name);
        if (mine == null) return;
        File local = statesDir(c, name);
        List<Doc> there = list(c, tree, mine);
        for (int slot = 1; slot <= LinkActivity.SLOTS; slot++) {
            String s = "slot" + slot;
            File f = new File(local, s + ".state");
            Doc r = child(there, s + ".state");
            if (r != null && (!f.exists() || r.modified > f.lastModified())) {
                for (String ext : new String[] { ".png", ".cheated" }) {
                    Doc x = child(there, s + ext); File y = new File(local, s + ext);
                    if (x != null) fetch(c, x, y); else y.delete();
                }
                fetch(c, r, f);
            } else if (f.exists() && (r == null || f.lastModified() > r.modified)) sendSlot(c, tree, mine, there, local, slot);
        }
    }
    /**
     * Saves a retired per-series app exported for this game (KEY.srm, states/KEY/slotN.*) become game NAME's, but only
     * where NAME has none yet, in the app or in the save folder. They are copied into the app's storage; the pull that
     * follows then sends them to the save folder under NAME. The exported files stay where they are.
     */
    private static void adopt(Context c, Uri tree, List<Doc> top, String name, String key) {
        File srm = new File(saveDir(c), name + ".srm");
        Doc old = child(top, key + ".srm");
        if (old != null && !old.dir() && !srm.exists() && child(top, name + ".srm") == null) fetch(c, old, srm);
        Doc st = child(top, "states");
        if (st == null || !st.dir()) return;
        List<Doc> games = list(c, tree, st.id);
        Doc from = child(games, key), mine = child(games, name);
        if (from == null || !from.dir()) return;
        File local = statesDir(c, name);
        for (int slot = 1; slot <= LinkActivity.SLOTS; slot++) if (new File(local, "slot" + slot + ".state").exists()) return;
        if (mine != null && mine.dir()) for (Doc d : list(c, tree, mine.id)) if (d.name.endsWith(".state")) return;
        List<Doc> there = list(c, tree, from.id);
        for (int slot = 1; slot <= LinkActivity.SLOTS; slot++) {
            String s = "slot" + slot;
            Doc r = child(there, s + ".state");
            if (r == null) continue;
            for (String ext : new String[] { ".png", ".cheated" }) { Doc x = child(there, s + ext); if (x != null) fetch(c, x, new File(local, s + ext)); }
            fetch(c, r, new File(local, s + ".state"));
        }
    }

    /**
     * A per-series app (not the library) hands its saves on: for each of its games, files/saves/PREFIXn.srm and
     * files/states/PREFIXn/slot* are written into the folder tree as KEY.srm and states/KEY/slot*, KEY = packId-n
     * ("mmx-1"), the names the franchise app's pull() adopts. Returns how many games had something to copy, or -1 if
     * the folder could not be written.
     */
    static int export(Context c, Uri tree, String packId, String prefix, int[] ids) {
        String root = rootId(tree);
        List<Doc> top = list(c, tree, root);
        int games = 0;
        boolean failed = false;
        for (int g : ids) {
            String key = packId + "-" + g;
            boolean any = false;
            File srm = new File(new File(c.getFilesDir(), "saves"), prefix + g + ".srm");
            if (srm.isFile()) { any = true; failed |= !send(c, tree, root, top, srm, key + ".srm"); }
            File local = new File(new File(c.getFilesDir(), "states"), prefix + g);
            String dir = null; List<Doc> there = null;
            for (int slot = 1; slot <= LinkActivity.SLOTS; slot++) {
                if (!new File(local, "slot" + slot + ".state").isFile()) continue;
                if (dir == null) {
                    String st = subdir(c, tree, root, "states");
                    dir = st == null ? null : subdir(c, tree, st, key);
                    if (dir == null) { failed = true; break; }
                    there = list(c, tree, dir);
                }
                any = true;
                sendSlot(c, tree, dir, there, local, slot);
            }
            if (any) games++;
        }
        return failed && games == 0 ? -1 : games;
    }

    private static void sendSlot(Context c, Uri tree, String dir, List<Doc> there, File local, int slot) {
        String s = "slot" + slot;
        for (String ext : new String[] { ".png", ".cheated" }) {
            File y = new File(local, s + ext);
            if (y.exists()) send(c, tree, dir, there, y, y.getName()); else remove(c, there, s + ext);
        }
        send(c, tree, dir, there, new File(local, s + ".state"), s + ".state");   // last: its time says the slot is complete
    }

    /** The game wrote its battery save: copy it to the save folder (in the background). */
    static void pushSave(Context c, final String name) {
        final Context a = c.getApplicationContext();
        OUT.execute(new Runnable() { public void run() {
            Uri tree = tree(a, SAVE_TREE);
            if (tree == null) return;
            String root = rootId(tree);
            File srm = new File(saveDir(a), name + ".srm");
            if (srm.exists()) send(a, tree, root, list(a, tree, root), srm, srm.getName());
        } });
    }
    /** A state was saved in slot: copy it, its picture and its cheat mark to the save folder (in the background). */
    static void pushState(Context c, final String name, final int slot) {
        final Context a = c.getApplicationContext();
        OUT.execute(new Runnable() { public void run() {
            Uri tree = tree(a, SAVE_TREE);
            if (tree == null) return;
            String st = subdir(a, tree, rootId(tree), "states"), mine = st == null ? null : subdir(a, tree, st, name);
            if (mine != null) sendSlot(a, tree, mine, list(a, tree, mine), statesDir(a, name), slot);
        } });
    }

    /** A name the app can use for its own files: the ROM's file name without its extension, minus characters no file system takes. */
    static String gameName(String fileName) {
        int dot = fileName.lastIndexOf('.');
        String n = (dot > 0 ? fileName.substring(0, dot) : fileName).replaceAll("[\\\\/:*?\"<>|\\x00-\\x1f]", "_").trim();
        if (n.length() > 120) n = n.substring(0, 120);
        return n.isEmpty() || n.startsWith(".") ? "game" + n : n;
    }
}

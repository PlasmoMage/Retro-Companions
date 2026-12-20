package com.plasmomage.mmxcompanion;

import android.graphics.Bitmap;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.concurrent.ConcurrentLinkedQueue;

/**
 * The emulator thread: one emulated frame per display refresh (or an accumulator on screens that aren't a multiple of 60.1 Hz),
 * audio resampled to follow (AudioOut), the picture handed to GameView. After Super Mario Advance Dual's Emu (Jack,
 * github.com/Nihilspire/SMBA-Dual-Screen-Mods, GPL-2.0-or-later; credit: "playtester").
 */
final class Emu extends Thread {
    interface Host {
        void osd(String s);
        /** The game's battery save was written to disk. */
        void saved();
        /** A save state was written in slot. */
        void stateSaved(int slot);
    }
    volatile int fastRuns = 4;                       // frames per refresh while fast-forwarding (a setting)

    volatile String cheats = "";                      // switched-on codes, applied once the game is loaded
    private final GameView view;
    /** The DS bottom screen's view on the second display (shares view's lock), or null. */
    volatile GameView view2;
    private final Host host;
    private final String romPath, sysDir, saveDir, stateDir;
    final Sys sys;
    final VSync vsync = new VSync();
    volatile int keyBits, axisBits;
    volatile boolean fast, paused = true, quit, started, audioOn = true, ffMusic = true;
    /** A cheat has been used since this game was started: achievements stay off until it is started again. */
    volatile boolean cheated;
    volatile String error = "";
    /** The discs of a multi-disc set (PS1 .m3u or .pbp), as JSON {"in":index,"list":[names]}; "" for one disc. */
    volatile String discs = "";
    volatile long frames;
    private final Object pauseLock = new Object();
    private final ConcurrentLinkedQueue<Runnable> jobs = new ConcurrentLinkedQueue<Runnable>();
    private final Bitmap[] bufs = new Bitmap[3];
    private int bufIdx, fw, fh;
    /** The system's address space as of the last snapshot (every 8 frames): its RAM regions, zeros between them. */
    final byte[] ram;
    /** Video RAM and palette, taken at the same moment. */
    final byte[] video = new byte[0x10210];
    private long snapAt = -100;
    private final ByteBuffer px = ByteBuffer.allocateDirect(640 * 480 * 2).order(ByteOrder.nativeOrder());
    private final short[] samples = new short[16384];
    private AudioOut audio;

    Emu(GameView v, Host h, Sys system, String rom, String sys, String save, String states) {
        super("emu");
        view = v; host = h; this.sys = system; romPath = rom; sysDir = sys; saveDir = save; stateDir = states;
        ram = new byte[system.space];
    }

    void setPaused(boolean p) {
        paused = p;
        if (p) vsync.stop(); else vsync.start();
        AudioOut a = audio;
        if (a != null) { if (p) a.pause(); else { a.resync(); a.play(); } }
        synchronized (pauseLock) { pauseLock.notifyAll(); }
    }
    void quit() { quit = true; setPaused(true); }

    /** Runs r on this thread between frames. */
    void post(Runnable r) { jobs.add(r); synchronized (pauseLock) { pauseLock.notifyAll(); } }
    void saveState(final int slot) {
        post(new Runnable() { public void run() {
            new java.io.File(stateDir).mkdirs();
            boolean ok = Native.stateSave(stateDir + "/slot" + slot + ".state") == 0;
            if (ok) { savePicture(slot); mark(slot, cheated); host.stateSaved(slot); }
            host.osd(ok ? "STATE " + slot + " SAVED" : "SAVE FAILED");
        } });
    }
    /** The picture on screen, kept beside the state for the slot list. Runs on this thread, so no new frame lands meanwhile. */
    private void savePicture(int slot) {
        java.io.File f = new java.io.File(stateDir, "slot" + slot + ".png");
        f.delete();
        Bitmap b;
        synchronized (view.lock) { b = view.frame; }
        if (b == null) return;
        try {
            java.io.FileOutputStream out = new java.io.FileOutputStream(f);
            try { b.copy(Bitmap.Config.RGB_565, false).compress(Bitmap.CompressFormat.PNG, 100, out); }   // at the frame's own size
            finally { out.close(); }
        } catch (Exception e) { f.delete(); }
    }
    /** Remembers that a state was made after cheating, so loading it later keeps achievements off. */
    private void mark(int slot, boolean on) {
        java.io.File f = new java.io.File(stateDir, "slot" + slot + ".cheated");
        try { if (on) f.createNewFile(); else f.delete(); } catch (Exception ignored) { }
    }
    private void taint() {
        cheated = true;
        try { Native.raBlock(true); } catch (Throwable ignored) { }
    }
    /** One-shot writes into work RAM (the cheat menu's heal, max and item actions). */
    void poke(final int[] offs, final byte[][] data) {
        post(new Runnable() { public void run() {
            taint();
            for (int i = 0; i < offs.length; i++) Native.write(offs[i], data[i]);
            snapAt = -100;
            synchronized (ram) { Native.readRegions(ram); }
        } });
    }
    void loadState(final int slot) {
        post(new Runnable() { public void run() {
            boolean ok = Native.stateLoad(stateDir + "/slot" + slot + ".state") == 0;
            if (ok) {
                if (new java.io.File(stateDir, "slot" + slot + ".cheated").exists()) taint();
                readDiscs(); rememberDisc();                            // a state brings back the disc it was saved with
                try { Native.raReset(); } catch (Throwable ignored) { }
            }
            host.osd(ok ? "STATE " + slot + " LOADED" : "NO STATE " + slot);
        } });
    }
    /** Swaps to disc i (from 0) and remembers it, so the game starts on it next time. */
    void setDisc(final int i) {
        post(new Runnable() { public void run() {
            int r = Native.discSet(i);
            readDiscs();
            if (r == 0) rememberDisc();
            host.osd(r == 0 ? "DISC " + (i + 1) + " IN" : "DISC NOT CHANGED");
        } });
    }
    private void readDiscs() {
        int n = Native.discCount();
        if (n < 2) { discs = ""; return; }
        org.json.JSONArray list = new org.json.JSONArray();
        for (int i = 0; i < n; i++) { String l = Native.discLabel(i); list.put(l.isEmpty() ? "Disc " + (i + 1) : l); }
        discs = "{\"in\":" + Native.discIndex() + ",\"list\":" + list + "}";
    }
    /** <stateDir>/disc: the disc in ("1") and its file, read before the next load (Native.discStart). */
    private void rememberDisc() {
        int i = Native.discIndex();
        java.io.File f = new java.io.File(stateDir, "disc");
        if (i <= 0) { f.delete(); return; }
        new java.io.File(stateDir).mkdirs();
        try (java.io.FileOutputStream o = new java.io.FileOutputStream(f)) { o.write((i + "\n" + Native.discPath(i)).getBytes("UTF-8")); } catch (Exception ignored) { }
    }
    private void startDisc() {
        java.io.File f = new java.io.File(stateDir, "disc");
        if (!f.isFile() || f.length() > 4096) return;
        try {
            byte[] b = new byte[(int) f.length()];
            try (java.io.FileInputStream in = new java.io.FileInputStream(f)) { int n = 0; while (n < b.length) { int k = in.read(b, n, b.length - n); if (k < 0) break; n += k; } }
            String[] t = new String(b, "UTF-8").split("\n", 2);
            if (t.length == 2) Native.discStart(Integer.parseInt(t[0].trim()), t[1]);
        } catch (Exception ignored) { }
    }
    void setCheats(final String codes) {
        cheats = codes;
        post(new Runnable() { public void run() { if (!codes.isEmpty()) taint(); Native.setCheats(codes); } });
    }
    void flush() { post(new Runnable() { public void run() { flushSave(); } }); }
    /** Writes the battery save if it changed, and tells the host. */
    private void flushSave() { if (Native.saveFlush() == 1) host.saved(); }

    @Override public void run() {
        try {
            if (sys == Sys.PSX && Bios.changed) { Bios.changed = false; Native.closeCore(); }   // so the core finds the new BIOS
            if (Native.useSystem(sys.name) != 0) { error = "no " + sys.label + " core in this app"; return; }
            if (Native.init(sysDir, saveDir) != 0) { error = "core init failed"; return; }   // once per core; again after a switch
            startDisc();
            int r = Native.load(romPath);
            if (r == -4) { error = "this device has no Vulkan, which " + sys.label + " games need"; return; }
            if (r != 0) { error = "load failed (" + r + ")"; return; }
            readDiscs();
            view.setAspect((float) Native.aspect());
            double rate = Native.rate();
            audio = new AudioOut((int) Math.round(rate > 0 ? rate : 48000));
            if (!paused) audio.play();
            try { Native.raBlock(false); } catch (Throwable ignored) { }
            if (!cheats.isEmpty()) taint();
            Native.setCheats(cheats);
            try { Native.raLoadGame(romPath); } catch (Throwable ignored) { }
            started = true;
            loop();
        } catch (Throwable t) {
            error = String.valueOf(t);
        } finally {
            started = false;
            try { Native.raUnload(); flushSave(); Native.setCheats(""); Native.unload(); } catch (Throwable ignored) { }
            if (audio != null) audio.release();
            vsync.stop();
        }
    }

    private void loop() {
        long seen = 0, next = System.nanoTime();
        double acc = 0;
        int vsyncsSinceRun = 0;
        while (!quit) {
            Runnable j;
            while ((j = jobs.poll()) != null) j.run();
            if (paused) {
                synchronized (pauseLock) {
                    if (paused && jobs.isEmpty() && !quit) { try { pauseLock.wait(200); } catch (InterruptedException ignored) { } }
                }
                seen = vsync.count(); next = System.nanoTime(); acc = 0;
                continue;
            }
            double coreFps = Native.fps(); if (coreFps <= 0) coreFps = 60.0988;
            double hz = vsync.hz();
            int runs;
            double effFps;
            long v = vsync.waitAfter(seen, 50);
            if (v < 0) {                                    // no vsync ticks (window hidden): timer pacing
                next += (long) (1e9 / coreFps);
                long wait = next - System.nanoTime();
                if (wait > 0) { try { Thread.sleep(wait / 1000000, (int) (wait % 1000000)); } catch (InterruptedException ignored) { } }
                else if (wait < -100000000) next = System.nanoTime();
                runs = 1; effFps = coreFps;
            } else {
                long ticks = Math.min(v - seen, 4);
                seen = v;
                next = System.nanoTime();
                int m = (int) Math.round(hz / coreFps);
                if (m >= 1 && Math.abs(hz / m - coreFps) / coreFps < 0.02) {
                    vsyncsSinceRun += ticks;
                    runs = vsyncsSinceRun / m;
                    vsyncsSinceRun -= runs * m;
                    effFps = hz / m;
                } else {
                    acc += ticks * coreFps / hz;
                    runs = (int) acc; acc -= runs;
                    effFps = coreFps;
                }
                if (runs > 2) runs = 2;
            }
            if (runs == 0) continue;
            boolean ff = fast;
            if (ff) runs *= Math.min(fastRuns, sys.maxFast);
            int pic = 0;
            boolean music = ff && ffMusic && audioOn && audio != null;
            Native.setMusicDivider(music ? Math.min(fastRuns, sys.maxFast) : 1);
            for (int i = 0; i < runs; i++) {
                int rr = Native.runFrame(keyBits | axisBits, px);
                if (rr != 0) pic = rr;
                frames++;
                int n = Native.audio(samples);
                if ((!ff || music) && audioOn && audio != null) audio.write(samples, n, coreFps / effFps);
                if (frames % 600 == 0) flushSave();          // the game's battery save, when it changed
            }
            if (frames - snapAt >= 8) { synchronized (ram) { Native.readRegions(ram); Native.readVideo(video); } snapAt = frames; }
            if (pic != 0) publish(pic >> 16, pic & 0xFFFF);
        }
    }

    private void publish(int w, int h) {
        Bitmap b = bufs[bufIdx];
        if (b == null || fw != w || fh != h) {
            fw = w; fh = h;
            for (int i = 0; i < 3; i++) bufs[i] = Bitmap.createBitmap(w, h, Bitmap.Config.RGB_565);
            b = bufs[bufIdx];
        }
        px.rewind();
        b.copyPixelsFromBuffer(px);
        GameView v2 = view2;
        synchronized (view.lock) { view.frame = b; if (v2 != null) v2.frame = b; }
        bufIdx = (bufIdx + 1) % 3;
        view.postInvalidateOnAnimation();
        if (v2 != null) v2.postInvalidateOnAnimation();
    }
}

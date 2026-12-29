package com.plasmomage.mmxcompanion;

import java.nio.ByteBuffer;

/** JNI entry points into libmmxdual.so (the frontend in native/; each system's core is its own libcore_<system>.so). After Jack's Native.java. */
public final class Native {
    static { System.loadLibrary("mmxdual"); }
    private Native() {}
    /** Picks the system, and so its core, before init and load. -1 if this app was built without that core. */
    public static int useSystem(String system) {
        // loaded here first, so l2core.c's dlopen by name finds it whatever the linker namespace does
        try { System.loadLibrary("core_" + system); } catch (UnsatisfiedLinkError e) { return -1; }
        return useSystemN(system);
    }
    private static native int useSystemN(String system);
    public static native String system();
    /** Size of the system's address space for read (0x60000 SNES, 0x10000 NES, 0x48000 GBA). */
    public static native int memSize();
    /** The RAM within it, as (offset, size) pairs; the rest reads as zeros. */
    public static native int[] regions();
    /** Copies each RAM region into out at its own offset; out holds memSize() bytes. */
    public static native void readRegions(byte[] out);
    /** The picture's display aspect (width / height), from the core: 4:3 SNES and NES, 3:2 GBA. */
    public static native double aspect();
    /** Touch, for cores that read a pointer: x and y from -0x7FFF (left, top) to 0x7FFF. */
    public static native void setPointer(int x, int y, boolean down);
    /** The sticks, for cores that read them (N64): left x and y, right x and y, from -0x7FFF (left, up) to 0x7FFF. */
    public static native void setAnalog(int lx, int ly, int rx, int ry);
    public static native int init(String sysDir, String saveDir);
    public static native int load(String romPath);
    public static native void unload();
    /** Closes the core; the next init starts it afresh (the PS1 core reads its BIOS folder only then). */
    public static native void closeCore();
    public static native double fps();
    /** PS1: the loaded disc's serial as the core read it ("SCUS94228"); "" for other systems. */
    public static native String discId();
    /** PS1 multi-disc sets (.m3u, .pbp): the count (0 or 1 for one disc), the disc in (from 0), a swap (0 done). */
    public static native int discCount();
    public static native int discIndex();
    public static native int discSet(int i);
    public static native String discLabel(int i);
    public static native String discPath(int i);
    /** Before load: start on disc i if the set's disc i is still that file. */
    public static native int discStart(int i, String path);
    public static native double rate();
    /** Writes the cartridge save to disk if it changed. 1 written, 0 unchanged. */
    public static native int saveFlush();
    /** Runs one frame; returns (w << 16 | h) when a new picture was copied into dst. */
    public static native int runFrame(int pad, ByteBuffer dst);
    public static native int audio(short[] out);
    /** Copies the system's address space (SNES work RAM 0 - 1FFFF; see native/l2core.h) from off into out. */
    public static native void read(int off, byte[] out, int n);
    /** Video RAM (0 - FFFF) then the palette (10000 - 101FF) and screen settings (10200); out must hold 0x10210 bytes. */
    public static native void readVideo(byte[] out);
    public static native int stateSave(String path);
    public static native int stateLoad(String path);
    /** Cheat codes in use (space separated), "" for none. */
    public static native void setCheats(String codes);
    /** Slows the sound chip alone to 1/n, so music keeps its speed while n frames run for each one shown. */
    public static native void setMusicDivider(int n);
    /** A Wii game's controller, set before load: 0 a Wii Remote held upright, 1 with a Nunchuk (the default), 2 held sideways. */
    public static native void setWiimote(int kind);
    /** One-shot write into the address space (256 bytes at most). */
    public static native void write(int off, byte[] data);

    // ---- RetroAchievements (native/ra.c, rcheevos rc_client). Softcore only. ----
    public static native int raInit(String agent);
    public static native String raAgentClause();
    public static native void raLogin(String user, String passOrToken, boolean isToken);
    public static native void raLogout();
    public static native void raLoadGame(String romPath);
    public static native void raUnload();
    public static native void raReset();
    /** While blocked no frame is looked at, so nothing can unlock. */
    public static native void raBlock(boolean blocked);
    public static native void raResponse(int id, int status, byte[] body);
    public static native String raStatus();
    public static native String raToken();
    public static native String raPoll();
    public static native String raList();
    static volatile String agent = "MMXCompanion";

    /** Called from native (any thread): does one rcheevos request on its own thread and hands the answer back. */
    static void httpRequest(final int id, final String url, final String post, final String contentType) {
        new Thread(new Runnable() { public void run() {
            int status = -2; byte[] body = new byte[0];   // -2: retryable client error
            java.net.HttpURLConnection c = null;
            try {
                c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
                c.setConnectTimeout(15000); c.setReadTimeout(20000);
                c.setRequestProperty("User-Agent", agent);
                if (post != null) {
                    byte[] d = post.getBytes("UTF-8");
                    c.setRequestMethod("POST"); c.setDoOutput(true);
                    c.setRequestProperty("Content-Type", contentType);
                    c.setFixedLengthStreamingMode(d.length);
                    java.io.OutputStream o = c.getOutputStream(); o.write(d); o.close();
                }
                status = c.getResponseCode();
                java.io.InputStream in = status >= 400 ? c.getErrorStream() : c.getInputStream();
                if (in != null) {
                    java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream(); byte[] b = new byte[8192]; int n;
                    while ((n = in.read(b)) > 0) bo.write(b, 0, n);
                    in.close(); body = bo.toByteArray();
                }
            } catch (Throwable t) { status = -2; }
            finally { if (c != null) c.disconnect(); }
            try { raResponse(id, status, body); } catch (Throwable ignored) { }
        } }, "ra-http").start();
    }
}

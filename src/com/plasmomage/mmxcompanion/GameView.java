package com.plasmomage.mmxcompanion;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.RectF;
import android.view.View;

/** Draws the game's picture at the biggest size of its aspect (4:3, or 3:2 for GBA) that fits, black around it, plus a short
 *  on-screen message. A DS game's picture is both screens, top above bottom (256x384): it is split and laid out by mode,
 *  and a touch on the lower screen goes to the game. */
final class GameView extends View {
    /** Not a DS game; DS: both screens (stacked or side by side, whichever fits bigger, unless the player picked one),
     *  the top screen alone, the bottom screen alone (the second display). */
    static final int SINGLE = 0, DS_AUTO = 1, DS_STACKED = 2, DS_SIDE = 3, DS_TOP = 4, DS_BOTTOM = 5;
    private volatile int mode = SINGLE;
    final Object lock;
    Bitmap frame;                       // written by the emulation thread under lock
    volatile String osd = "";
    volatile long osdUntil;
    private final Paint pix = new Paint(), txt = new Paint(), box = new Paint();
    private final Rect src = new Rect();
    private final RectF dst = new RectF();
    private volatile boolean amb;           // blurred copy of the picture behind it, filling the side bars
    private Bitmap b1, b2, b3; private Canvas k1, k2, k3;
    private final Paint ambP = new Paint(Paint.FILTER_BITMAP_FLAG), dimP = new Paint();
    private final Rect sr = new Rect(), dr = new Rect();
    private final RectF ambR = new RectF();
    void setAmbient(boolean on) { amb = on; postInvalidate(); }
    private volatile float aspect = 4f / 3f;
    /** The picture's display aspect, width / height (from the core). */
    void setAspect(float a) { if (a > 0.5f && a < 4f) { aspect = a; postInvalidate(); } }
    void setMode(int m) { if (mode != m) { mode = m; postInvalidate(); } }
    int mode() { return mode; }
    /** The aspect this view lays out at: the core's for one picture, the screens' arrangement for DS. */
    float layoutAspect() { return layoutAspect(getWidth(), getHeight()); }
    float layoutAspect(float W, float H) {
        switch (stacking(W, H)) {
            case DS_STACKED: return 256f / 384f;
            case DS_SIDE: return 512f / 192f;
            case DS_TOP: case DS_BOTTOM: return 256f / 192f;
            default: return aspect;
        }
    }
    /** DS_AUTO resolved: side by side when that shows the screens bigger than one above the other. */
    private int stacking(float W, float H) {
        int m = mode;
        if (m != DS_AUTO) return m;
        if (W <= 0 || H <= 0) return DS_SIDE;
        float side = Math.min(W / 512f, H / 192f), stack = Math.min(W / 256f, H / 384f);
        return side >= stack ? DS_SIDE : DS_STACKED;
    }
    private final Rect srcB = new Rect();
    private final RectF dstB = new RectF();
    private boolean hasLower;                 // dstB holds the lower screen's place on this view

    @Override public boolean onTouchEvent(android.view.MotionEvent e) {
        if (mode == SINGLE || mode == DS_TOP) return super.onTouchEvent(e);
        int a = e.getActionMasked();
        boolean down = a == android.view.MotionEvent.ACTION_DOWN || a == android.view.MotionEvent.ACTION_MOVE
            || a == android.view.MotionEvent.ACTION_POINTER_DOWN;
        RectF r;
        synchronized (lock) { r = hasLower ? new RectF(dstB) : null; }
        if (r == null || r.width() <= 0) return true;
        float x = (e.getX() - r.left) / r.width() * 256f, y = (e.getY() - r.top) / r.height() * 192f;
        boolean inside = x >= 0 && x < 256 && y >= 0 && y < 192;
        if (a == android.view.MotionEvent.ACTION_DOWN && !inside) return false;
        x = Math.max(0, Math.min(255.99f, x)); y = Math.max(0, Math.min(191.99f, y)) + 192;
        // libretro pointer: -0x7FFF .. 0x7FFF over the whole 256x384 picture
        int px = (int) (x / 256f * 0xFFFE) - 0x7FFF, py = (int) (y / 384f * 0xFFFE) - 0x7FFF;
        try { Native.setPointer(px, py, down && a != android.view.MotionEvent.ACTION_UP); } catch (Throwable ignored) { }
        return true;
    }
    private void drawAmbient(Canvas c, Bitmap f, float W, float H) {
        if (b1 == null) {
            b1 = Bitmap.createBitmap(120, 80, Bitmap.Config.ARGB_8888); b2 = Bitmap.createBitmap(60, 40, Bitmap.Config.ARGB_8888); b3 = Bitmap.createBitmap(30, 20, Bitmap.Config.ARGB_8888);
            k1 = new Canvas(b1); k2 = new Canvas(b2); k3 = new Canvas(b3); dimP.setColor(0x99000000);
        }
        sr.set(0, 0, f.getWidth(), f.getHeight());                       // halve three times: each step is a box average, so this is a real blur
        dr.set(0, 0, 120, 80); k1.drawBitmap(f, sr, dr, ambP);
        sr.set(0, 0, 120, 80); dr.set(0, 0, 60, 40); k2.drawBitmap(b1, sr, dr, ambP);
        sr.set(0, 0, 60, 40); dr.set(0, 0, 30, 20); k3.drawBitmap(b2, sr, dr, ambP);
        float s = Math.max(W / 30f, H / 20f), w = 30 * s, h = 20 * s;     // cover the whole view, cropping what doesn't fit
        RectF d = ambR; d.set((W - w) / 2, (H - h) / 2, (W + w) / 2, (H + h) / 2);
        sr.set(0, 0, 30, 20); c.drawBitmap(b3, sr, d, ambP);
        c.drawRect(0, 0, W, H, dimP);
    }
    private volatile int filter;          // 0 off, 1 LCD3x grid, 2 LCD grid v2 (grid + RGB sub-pixels), 3 CRT (scanlines + vignette)
    private Bitmap mask; private int mw, mh, mcols, mrows, mmode;
    private final Paint gridP = new Paint(), maskP = new Paint(), mulP = new Paint();
    { mulP.setXfermode(new android.graphics.PorterDuffXfermode(android.graphics.PorterDuff.Mode.MULTIPLY)); }

    void setFilter(int m) { filter = m; postInvalidate(); }

    /** The filter's mask, drawn once per size into a bitmap that is laid over each frame (mode 1 blends dark lines, modes 2-3 multiply). */
    private void ensureMask(int w, int h, int cols, int rows, int mode) {
        if (mask != null && mw == w && mh == h && mcols == cols && mrows == rows && mmode == mode) return;
        if (mask != null) mask.recycle();
        mask = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); mw = w; mh = h; mcols = cols; mrows = rows; mmode = mode;
        Canvas mc = new Canvas(mask);
        float sx = w / (float) cols, sy = h / (float) rows, th = Math.max(1f, Math.min(sx, sy) / 3f);
        if (mode == 1) {
            gridP.setColor(Color.argb(105, 0, 0, 0)); gridP.setStrokeWidth(th); gridP.setAntiAlias(true);
            for (int i = 1; i < cols; i++) mc.drawLine(i * sx, 0, i * sx, h, gridP);
            for (int j = 1; j < rows; j++) mc.drawLine(0, j * sy, w, j * sy, gridP);
        } else if (mode == 2) {
            mc.drawColor(Color.WHITE);
            gridP.setAntiAlias(true); gridP.setStyle(Paint.Style.FILL);
            for (int i = 0; i < cols; i++) {                                  // each pixel's three sub-pixel columns, lit one colour each
                float x0 = i * sx, t = sx / 3f;
                gridP.setColor(Color.rgb(255, 175, 175)); mc.drawRect(x0, 0, x0 + t, h, gridP);
                gridP.setColor(Color.rgb(175, 255, 175)); mc.drawRect(x0 + t, 0, x0 + 2 * t, h, gridP);
                gridP.setColor(Color.rgb(175, 175, 255)); mc.drawRect(x0 + 2 * t, 0, x0 + sx, h, gridP);
            }
            gridP.setColor(Color.rgb(120, 120, 120)); gridP.setStrokeWidth(th); gridP.setStyle(Paint.Style.STROKE);
            for (int i = 1; i < cols; i++) mc.drawLine(i * sx, 0, i * sx, h, gridP);
            for (int j = 1; j < rows; j++) mc.drawLine(0, j * sy, w, j * sy, gridP);
        } else {
            mc.drawColor(Color.WHITE);
            gridP.setStyle(Paint.Style.FILL); gridP.setAntiAlias(false);
            for (int j = 0; j < rows; j++) {                                  // a scanline per source row: bright in the middle, dark between rows
                float y0 = j * sy;
                gridP.setShader(new android.graphics.LinearGradient(0, y0, 0, y0 + sy, new int[] { Color.rgb(120, 120, 120), Color.WHITE, Color.WHITE, Color.rgb(120, 120, 120) }, new float[] { 0f, .35f, .65f, 1f }, android.graphics.Shader.TileMode.CLAMP));
                mc.drawRect(0, y0, w, y0 + sy + 1, gridP);
            }
            gridP.setShader(null);
            Paint v = new Paint(); v.setShader(new android.graphics.RadialGradient(w / 2f, h / 2f, (float) Math.hypot(w, h) / 2f, new int[] { Color.WHITE, Color.WHITE, Color.rgb(165, 165, 165) }, new float[] { 0f, .55f, 1f }, android.graphics.Shader.TileMode.CLAMP));
            mc.drawRect(0, 0, w, h, v);
        }
    }

    GameView(Context c) { this(c, new Object()); }
    /** A view that shares another's lock and frame (the DS bottom screen on the second display). */
    GameView(Context c, Object lock) {
        super(c);
        this.lock = lock;
        pix.setFilterBitmap(false);
        pix.setDither(false);
        txt.setColor(0xFFE6B84A); txt.setAntiAlias(true); txt.setTextAlign(Paint.Align.CENTER); txt.setFakeBoldText(true);
        box.setColor(0xC0000000);
        setBackgroundColor(0xFF000000);
    }

    void showOsd(String s) { osd = s; osdUntil = System.currentTimeMillis() + 1500; postInvalidate(); }

    /** One picture (or one DS screen) from f's src into dst, with the screen filter over it. */
    private void drawScreen(Canvas c, Bitmap f, Rect s, RectF d) {
        c.drawBitmap(f, s, d, pix);
        int fm = filter, w = s.width(), h = s.height();
        if (fm > 0 && w <= 256 && d.width() >= w * 2) {
            ensureMask(Math.round(d.width()), Math.round(d.height()), w, h, fm);
            c.drawBitmap(mask, d.left, d.top, fm == 1 ? maskP : mulP);
        }
    }

    @Override protected void onDraw(Canvas c) {
        c.drawColor(0xFF000000);
        Bitmap f;
        synchronized (lock) {
            f = frame;
            if (f == null) return;
            float W = getWidth(), H = getHeight();
            int st = mode == SINGLE ? SINGLE : stacking(W, H);
            float ar = layoutAspect(W, H), gh = Math.min(H, W / ar), gw = gh * ar;
            dst.set(Math.round((W - gw) / 2), Math.round((H - gh) / 2), Math.round((W + gw) / 2), Math.round((H + gh) / 2));
            hasLower = false;
            if (st == SINGLE || f.getHeight() < 384) {                     // one picture (or a DS frame not yet in)
                src.set(0, 0, f.getWidth(), f.getHeight());
                if (amb && (W - gw > 2 || H - gh > 2)) drawAmbient(c, f, W, H);
                drawScreen(c, f, src, dst);
            } else {
                if (amb && (W - gw > 2 || H - gh > 2)) drawAmbient(c, f, W, H);
                src.set(0, 0, 256, 192); srcB.set(0, 192, 256, 384);
                if (st == DS_TOP) drawScreen(c, f, src, dst);
                else if (st == DS_BOTTOM) { dstB.set(dst); hasLower = true; drawScreen(c, f, srcB, dstB); }
                else {
                    RectF top = new RectF(dst);
                    if (st == DS_STACKED) { float mid = Math.round(dst.top + dst.height() / 2); top.bottom = mid; dstB.set(dst.left, mid, dst.right, dst.bottom); }
                    else { float mid = Math.round(dst.left + dst.width() / 2); top.right = mid; dstB.set(mid, dst.top, dst.right, dst.bottom); }
                    hasLower = true;
                    drawScreen(c, f, src, top); drawScreen(c, f, srcB, dstB);
                }
            }
        }
        if (System.currentTimeMillis() < osdUntil) {
            float sz = Math.max(18, getHeight() / 22f);
            txt.setTextSize(sz);
            String t = osd;
            float w = txt.measureText(t) + sz, x = getWidth() / 2f, y = dst.top + sz * 1.6f;
            c.drawRect(x - w / 2, y - sz * 1.2f, x + w / 2, y + sz * 0.4f, box);
            c.drawText(t, x, y, txt);
            postInvalidateDelayed(100);
        }
    }
}

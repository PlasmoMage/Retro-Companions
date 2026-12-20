# The PSP system-dialog atlas

PPSSPP draws the PSP's own dialogs (save data, "this game autosaves", messages) from `ppge_atlas.zim` and
`ppge_atlas.meta`: a texture of letters and the four face-button symbols. The atlas PPSSPP ships is drawn from two fonts
that are not free (its `ppge_atlasscript.txt` names KozGoPro and Arial Unicode), so the app does not ship it. Without an
atlas those dialogs show with no text, and a game can't be started without answering them.

This folder holds a free one, made for the app:

- **Letters**: Roboto Condensed Regular (© 2011 The Roboto Project Authors, SIL Open Font License 1.1, see
  [`licenses/Roboto-Condensed-OFL-1.1.txt`](../../licenses/Roboto-Condensed-OFL-1.1.txt)), the copy in PPSSPP's own
  `assets/`. Basic Latin, Latin-1 and PPSSPP's set of symbols (`UWS`): English text only.
- **Button symbols**: plain shapes drawn by [`buttons.py`](buttons.py) (`buttons/*.png`).
- **Made with** PPSSPP's `ext/native/tools/atlastool` (GPL-2.0-or-later), in its default 16-bit format (what PPSSPP's
  loader expects): `atlastool ppge_atlasscript.txt ppge` with FONTS and BUTTONS in the script replaced by absolute paths.

`tools/build_apk.sh` puts these two files and PPSSPP's `compat.ini` in the APK (`assets/psp/`); the app copies them to
the core's system folder (`PPSSPP/`) before a PSP game starts. Checked on the desktop (tests/probe.c with the PPSSPP
core): Maverick Hunter X's and Powered Up's first-start dialogs read correctly and can be answered.

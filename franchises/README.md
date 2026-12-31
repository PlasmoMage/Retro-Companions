# Franchise apps

One app per series, made from the one app (Retro Companions, [`app/`](../app/README.md)) with a smaller list: only that
series' companion packs built in, only the emulators its games need, a library that lists only those systems, and a
pack screen and catalog that show only its packs. Same code and same rules for packs as the one app
([docs/TEMPLATE.md](../docs/TEMPLATE.md)). The all-in-one app is built as before and is not changed by these files.

Each franchise app has its own application id, so it installs next to Retro Companions and the old per-series apps.

## The files

| File | App | App id | Packs | Systems | Theme |
|---|---|---|---|---|---|
| [megaman.json](megaman.json) | Mega Man Companion | `com.plasmomage.megamancompanion` | mm, mmx, mmz, mmzx, mmsf, mml, mmbn, mmcl | NES, SNES, GBA, DS, PS1, GB | Hunter Console |
| [castlevania.json](castlevania.json) | Castlevania Companion | `com.plasmomage.castlevaniacompanion` | castlevania, cvcl | NES, SNES, Genesis, GBA, DS, PS1, GB | Gothic Classic |
| [zelda.json](zelda.json) | Zelda Companion | `com.plasmomage.zeldacompanion` | zelda, zcl | NES, SNES, GBA, DS, GB | Adventurer's Slate |
| [finalfantasy.json](finalfantasy.json) | Final Fantasy Companion | `com.plasmomage.finalfantasycompanion` | ff | NES, SNES, GBA, DS, PS1, GB | Arcane Grimoire |
| [metroid.json](metroid.json) | Metroid Companion | `com.plasmomage.metroidcompanion` | metroid, mtcl | NES, SNES, GBA, DS, GB, GameCube | Visor HUD |
| [kirby.json](kirby.json) | Kirby Companion | `com.plasmomage.kirbycompanion` | kirby, kcl | NES, SNES, GB, GBA, N64, DS | Sticker Album |

Released: Mega Man Companion 0.11 ([downloads](../downloads/README.md#mega-man-companion-version-011)). The others are not released yet. The systems are the ones of each series' games that the one app can already play
(GB is Game Boy and Game Boy Color, one core: from F2); N64 and PSP are added when the one app has them.

```jsonc
{
  "name": "Mega Man Companion",                 // the app's name, on the launcher and in the library
  "tagline": "Fan-made and unofficial",         // shown with the name in the library and its About
  "appId": "com.plasmomage.megamancompanion",   // its own application id: never change it after the first release
  "version": "0.1",                             // MAJOR.MINOR; the version code is MAJOR*1000+MINOR and must go up every release
  "keystore": "megamancompanion",               // signs with tools/megamancompanion.keystore (+ .pass), out of git
  "agent": "MegaManCompanion",                  // RetroAchievements user agent
  "icon": null,                                 // a folder next to this file with mipmap-*/ic_launcher.png; null: the one app's icon
  "packs": ["mm", "mmx", "mmbn"],               // the only packs it plays: built in if packs/ID exists, otherwise from the catalog later
  "systems": ["nes", "snes", "gba", "nds", "psx"],  // the only cores it carries and the only ROMs its library lists
  "theme": "neon"                               // the theme it starts in: gothic, pixel, neon, grimoire, slate (default), sticker, hunter, crystal, visor or adventurer
}
```

Everything else (the catalog address, the page, the pack host) comes from [`app/pack.json`](../app/pack.json). A pack
listed in `packs` that has no folder in `packs/` yet is left out of the APK, but the app installs it from the catalog
once it is there. The build stops if a pack has games on a system the file doesn't list, or if the one app has no core
for a system. `theme` is only where the app starts: the player's own choice (⚙ → THEME, or the library's settings)
always wins. The all-in-one app starts in Modern Slate.

Icons: the project owner supplies each app's icon (no publisher logos or character art). Until then the build uses the
one app's icon. Mega Man Companion's (0.2 on) is `megaman-icon/`, drawn from plain shapes (a life bar, a charged shot,
a bolt) by `tools/megaman_icon.py`; Zelda Companion's is `zelda-icon/`, drawn the same way (a sword, three hearts, a key)
by `tools/zelda_icon.py`; Metroid Companion's is `metroid-icon/` (a missile, a planet, energy tanks) by
`tools/metroid_icon.py`; Golden Sun Companion's is `goldensun-icon/` (a sun over a parchment horizon and four element gems)
by `tools/goldensun_icon.py`. Final Fantasy Companion's `finalfantasy-icon/` is FF Companion's icon (`packs/ff/res`, supplied by
the project owner). Replace a folder to change it.

## Building

```
tools/setup_toolchain.sh                                  # once, as for any app
NEW_KEY=1 tools/build_app.sh franchises/megaman.json      # first build ever of this app: makes its key
tools/build_app.sh franchises/megaman.json                # every build after that
```

The APK is written to `out/<name> <version>.apk`. The key (`tools/KEYSTORE.keystore` and `.pass`) must be kept, out of
git: every later version has to be signed with it.

How it works: `tools/build_app.sh` copies `app/` to `out/franchise/NAME/`, writes a `pack.json` there from
`app/pack.json` and the franchise file (with `"packs"` the packs built in and `"onlyPacks"` the full list), and builds it
like the one app. In the app, `Pack.onlyPacks` limits which built-in, downloaded and catalog packs are used or listed.

# Session prompts for the franchise apps

How to use: start a new session with the PlasmoMage/Retro-Companions repo, paste **the common start** below, then the
block for the session (F1, MM-1 ...). Run them one at a time, in the order of `docs/PLAN_FRANCHISES.md` (on the
`plans` branch, with the other planning documents). Upload the
ROMs or discs a session needs when it asks; they are never committed.

## The common start (paste first, every time)

```
Work in PlasmoMage/Retro-Companions (public, GPL-3.0-or-later). Pull the latest main first: other sessions push to it often.

The planning documents (docs/PLAN_*.md and this prompt list) are kept on the "plans" branch, not on main: fetch it
(git fetch origin plans) and read them with git show origin/plans:docs/<file>. Never add planning documents to main; if
a plan needs updating, commit that to the plans branch only.

Read first: docs/PLAN_FRANCHISES.md on the plans branch (the plan you are part of), docs/PLAN_ONE_APP.md on the plans
branch (the one app: packs, the rules for untrusted packs, cheats, catalog), docs/TEMPLATE.md on main (how a pack
works), app/README.md, and the README of any pack you touch. Earlier session for reference only: session_01528SQesJf1a7HzpNB5ywWU (it wrote the plan). Take tasks only from me
and the plan.

Rules:
- Work on a branch named claude/<topic>. When the step is done and checked, open a pull request for me to merge.
- Never commit ROMs, discs, BIOS files, saves, save states, memory dumps, cheat files or keystores. A new app's first
  build needs NEW_KEY=1; send me the new key and its password, and keep them out of git.
- Commit author: PlasmoMage <8144633+PlasmoMage@users.noreply.github.com>. Keep the repo's Co-Authored-By and
  Claude-Session lines. Never use my real email.
- Don't publish releases. Write me a release draft instead (tag, title, notes), like the earlier ones.
- Don't rewrite history, force-push or delete branches without my approval of the exact command.
- English releases only. Game facts written by hand; memory addresses from your own mapping with tests/probe.c or from a
  map whose licence allows it (name it in the pack's README). Nothing copied from the ROM, wikis or unlicensed projects.
- App names say fan-made and unofficial; icons use no publisher logos or character art.
- Build and release only this franchise's app. The old per-series apps are archived and Retro Companions (the
  all-in-one app) is on hold: don't build them or keep them in step. Add each new pack or pack version to "Retro
  Companions: waiting packs" in docs/PLAN_FRANCHISES.md (plans branch).
- For each game: check the pack renders with no errors (tests/pack_preview.js or the pack's page_preview.js) and, for a
  live pack, that its values match the game in tests/probe.c. Make dual-screen screenshots the way packs/mmx/tests does.
- Update the pack README, the main README's table and downloads/README.md for anything released.
- Tell me at the end: what was done, what was checked and how, and anything you couldn't do (a missing ROM, no usable
  memory map) with the reason.
```

## Groundwork

### F1: franchise builds and checklist-only packs

```
Do step F1 of docs/PLAN_FRANCHISES.md.
1. Franchise builds: tools/build_app.sh takes a franchise file (e.g. franchises/megaman.json: name, app id, icon, version,
   keystore, packs, systems) and builds an app with only those packs built in, only those cores, and a library that
   lists only those systems. The pack screen and catalog show only the franchise's packs. The all-in-one app is
   unchanged. Make the six franchise files from the table in the plan; build none of them yet except a test build.
2. Checklist-only packs: a pack can set "checklist": true and list games with no ROM (name, system label, year). The
   library shows them in their own section; opening one shows the pack's pages with no game running (no emulator, no
   memory). Ticks are kept per game. Make packs/example show one checklist game.
3. Retire GS Companion: the Golden Sun pack is already in the all-in-one app. Check that its games and pages work there
   as in GS Companion 0.1, check where GS Companion keeps saves and states and write how to carry them over, then mark
   the README row "Retired, use Retro Companions" (keep the old download and release).
```

### F2: Game Boy and Game Boy Color

```
Do step F2 of docs/PLAN_FRANCHISES.md.
1. Add Game Boy and Game Boy Color to the one app. Use SameBoy (MIT, already used by apps/zelda-gbc) unless there is a
   good reason not to; say why if you choose otherwise. Library extensions .gb and .gbc, game identity from the header
   (title, CGB flag, checksum), save RAM, states, RetroAchievements, cheats (Game Genie and GameShark).
2. Move the Zelda GBC companion into packs/zelda as a one-app pack (Link's Awakening DX, Oracle of Seasons, Oracle of
   Ages), keeping what it reads live. apps/zelda-gbc stays as it is until Z-4 retires it.
3. Release draft for the all-in-one app with Game Boy added.
```

## Mega Man

### MM-1: the Mega Man app

```
Do MM-1 of docs/PLAN_FRANCHISES.md: build Mega Man Companion from franchises/megaman.json with the mm, mmx and mmbn
packs. Check each game works as in its old app (MM Companion 0.3, MMX Companion 1.4, MMBN Companion 0.3). Add the app
to the README and downloads, and write a release draft. The old apps stay until MM-7.
```

### MM-2 to MM-7

```
Do MM-2 of docs/PLAN_FRANCHISES.md: add Mega Man 7 (SNES), Mega Man & Bass (GBA) and Mega Man I-V (Game Boy) to the
Mega Man app, read live (weapons, tanks, bosses beaten, bolts/screws or CDs where the game has them). Ask me for the ROMs.
```

```
Do MM-3 of docs/PLAN_FRANCHISES.md: add Mega Man 8 and Mega Man X4, X5 and X6 (PS1) to the Mega Man app, read live
(X4-X6: armor parts, Heart Tanks, Sub Tanks, weapons, the X/Zero choice; X5-X6: rescued Reploids and parts). Ask me for
the discs.
```

```
Do MM-4 of docs/PLAN_FRANCHISES.md: add Mega Man Zero 1-4 (GBA) to the Mega Man app, read live (Cyber-elves, EX skills,
mission ranks, weapons and their levels).
```

```
Do MM-5 of docs/PLAN_FRANCHISES.md: add Mega Man ZX, ZX Advent and Star Force 1-3 (all versions, DS) to the Mega Man
app, read live (ZX: Biometals, missions, map; Star Force: Battle Cards, folder, Brothers).
```

```
Do MM-6 of docs/PLAN_FRANCHISES.md: add Mega Man Legends, Legends 2 and The Misadventures of Tron Bonne (PS1) to the
Mega Man app, read live (special weapons and parts, Zenny, ruins, side quests).
```

```
Do MM-7 of docs/PLAN_FRANCHISES.md: add checklist-only pages for Mega Man 9, 10, 11, X7 and X8, and for X: Command Mission and
Battle Network: Network Transmission (GameCube). Then retire MM
Companion (NES), MMX Companion and MMBN Companion: check where each keeps saves and states, write how to carry them
into the Mega Man app (or add an import), and mark their README rows "Retired, use Mega Man Companion".
```

## Castlevania

```
Do CV-1 of docs/PLAN_FRANCHISES.md: build Castlevania Companion from franchises/castlevania.json with the castlevania
pack, check the six GBA and DS games work as in CV Companion 0.3, and add Castlevania, II: Simon's Quest and III:
Dracula's Curse (NES), read live (hearts, sub-weapon, whip level, stage/block; Simon's Quest: Dracula's parts, items,
day/night; III: partner). README, downloads, release draft.
```

```
Do CV-2 of docs/PLAN_FRANCHISES.md: add Super Castlevania IV and Dracula X (SNES) and Bloodlines (Genesis) to the
Castlevania app, read live.
```

```
Do CV-3 of docs/PLAN_FRANCHISES.md: add The Castlevania Adventure, II: Belmont's Revenge and Legends (Game Boy), and
Symphony of the Night and Chronicles (PS1), to the Castlevania app, read live (Symphony of the Night: map percentage,
relics, familiars, equipment, the inverted castle).
```

```
Do CV-4 of docs/PLAN_FRANCHISES.md: add checklist-only pages for Lament of Innocence, Curse of Darkness, Lords of Shadow
1-2 and Harmony of Despair, and for Judgment and The Adventure ReBirth (Wii) and Mirror of Fate (3DS). Then retire CV Companion (saves, README row "Retired, use Castlevania Companion").
```

## The Legend of Zelda

```
Do Z-1 of docs/PLAN_FRANCHISES.md: build Zelda Companion from franchises/zelda.json with packs/zelda (made in F2),
check the three GBC games work as in Zelda GBC Companion 0.2, and add The Legend of Zelda and Zelda II (NES) and A Link
to the Past (SNES), read live (items, hearts and containers, dungeons and their maps, compasses and keys). README,
downloads, release draft.
```

```
Do Z-2 of docs/PLAN_FRANCHISES.md: add Link's Awakening (Game Boy), A Link to the Past & Four Swords and The Minish Cap
(GBA) to the Zelda app, read live (Minish Cap: Kinstones, figurines, Mysterious Shells).
```

```
Do Z-3 of docs/PLAN_FRANCHISES.md: add Phantom Hourglass and Spirit Tracks (DS) to the Zelda app, read live (items,
treasures, ship or train parts, sea or rail map).
```

```
Do Z-4 of docs/PLAN_FRANCHISES.md: add checklist-only pages for Breath of the Wild, Tears of the Kingdom, Link's
Awakening (2019) and Echoes of Wisdom, and for The Wind Waker, Four Swords Adventures, Twilight Princess
(GameCube), Skyward Sword (Wii), Ocarina of Time 3D, Majora's Mask 3D, A Link Between Worlds and Tri Force Heroes (3DS). Then retire Zelda GBC Companion (apps/zelda-gbc): saves, README row "Retired, use
Zelda Companion".
```

## Final Fantasy

```
Do FF-1 of docs/PLAN_FRANCHISES.md: build Final Fantasy Companion from franchises/finalfantasy.json with the ff pack and
check its nine games work as in FF Companion 0.3. Then make Final Fantasy II (IV) and III (VI) on the SNES read live
(party, levels, HP/MP, gil, items, espers or story progress), keeping hand ticks where nothing can be read. README,
downloads, release draft.
```

```
Do FF-2 of docs/PLAN_FRANCHISES.md: make Final Fantasy (NES), Mystic Quest and the GBA games (Dawn of Souls, IV, V and
VI Advance, Tactics Advance) read live in the Final Fantasy app, as FF-1 did for the SNES games.
```

```
Do FF-3 of docs/PLAN_FRANCHISES.md: add Final Fantasy VII (PS1, three discs) to the Final Fantasy app, read live
(party, materia, limit breaks, Chocobos, Gold Saucer, things you can miss by disc).
```

```
Do FF-4 of docs/PLAN_FRANCHISES.md: add Final Fantasy VIII and IX (PS1, four discs each) to the Final Fantasy app, read
live (VIII: GFs, cards, magic; IX: abilities, Chocobo Hot and Cold, things you can miss).
```

```
Do FF-5 of docs/PLAN_FRANCHISES.md: add Final Fantasy Tactics, Anthology (V, VI), Origins (I, II) and Chronicles (IV)
(PS1) to the Final Fantasy app, read live where a game differs from the version the pack already reads.
```

```
Do FF-6 of docs/PLAN_FRANCHISES.md: add the DS games (III, IV, Tactics A2, Revenant Wings, Crystal Chronicles: Ring of
Fates and Echoes of Time, The 4 Heroes of Light) to the Final Fantasy app, read live where a usable map can be made.
```

```
Do FF-7 of docs/PLAN_FRANCHISES.md: add checklist-only pages for X, X-2, XII, XIII, XIII-2, Lightning Returns, XV,
XVI, VII Remake, VII Rebirth and Type-0 HD, and for Crystal Chronicles (GameCube) and The Crystal Bearers (Wii). Then retire FF Companion (saves, README row "Retired, use Final Fantasy
Companion").
```

## Metroid

```
Do MT-1 of docs/PLAN_FRANCHISES.md: build Metroid Companion from franchises/metroid.json as a new app, with Metroid
(NES), Metroid II (Game Boy) and Super Metroid (SNES), read live (items, missiles/tanks collected per area, bosses,
map percentage, Metroids left in II). README, downloads, release draft. Ask me for the icon, or use the one app's.
```

```
Do MT-2 of docs/PLAN_FRANCHISES.md: add Metroid Fusion and Zero Mission (GBA) and Metroid Prime Hunters (DS) to the
Metroid app, read live.
```

```
Do MT-3 of docs/PLAN_FRANCHISES.md: add checklist-only pages for Metroid Dread, Prime Remastered and Prime 4: Beyond, and for Prime, Prime 2: Echoes
(GameCube), Prime 3: Corruption, Other M (Wii), Samus Returns and Federation Force (3DS).
```

## Kirby

```
Do K-1 of docs/PLAN_FRANCHISES.md: build Kirby Companion from franchises/kirby.json as a new app, with Kirby's Adventure
(NES), Kirby's Dream Land 1-2 (Game Boy), Kirby Super Star and Kirby's Dream Land 3 (SNES), read live (stages cleared,
Rainbow Drops, Heart Stars, sub-game progress, Super Star's Great Cave Offensive treasures). README, downloads, release
draft.
```

```
Do K-2 of docs/PLAN_FRANCHISES.md: add Nightmare in Dream Land and The Amazing Mirror (GBA), and Canvas Curse, Squeak
Squad, Super Star Ultra and Mass Attack (DS) to the Kirby app, read live (Amazing Mirror: map, mirror shards, chests).
```

```
Do K-3 of docs/PLAN_FRANCHISES.md: add checklist-only pages for Rainbow Curse, Star Allies, Forgotten Land and Return
to Dream Land Deluxe, and for Air Ride (GameCube), Epic Yarn, Return to Dream Land (Wii), Triple Deluxe and Planet
Robobot (3DS).
```

## Newer cores

```
Do steps 9-11 of docs/PLAN_MORE_SYSTEMS.md (3D rendering, then N64, then PSP), one system per session. When a system is
in, list the franchise games from docs/PLAN_FRANCHISES.md that it unlocks, and add them to the plan's order as sessions.
```

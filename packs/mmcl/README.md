# Mega Man Checklists (no ROM)

Part of [Retro Companions](../../README.md). Game pack: this folder. Built into Mega Man Companion 0.10
([downloads](../../downloads/README.md#mega-man-companion-version-010)), the Mega Man franchise app. It has no app of its own.

Checklists for the Mega Man games the app doesn't play, for use beside a console or a PC: **Mega Man 9**, **10** and
**11**, **Mega Man X7** and **X8**, and the two GameCube games, **Mega Man X: Command Mission** and **Mega Man Battle
Network: Network Transmission**. They are checklist games (`"system": "checklist"`, see
[docs/TEMPLATE.md](../../docs/TEMPLATE.md#checklist-games-no-rom)): the library lists them under "Checklists, no ROM
needed", and opening one shows its LIST page with no game running. Nothing is read live; ticks are kept per game.

## Screenshots
<p align="center">
  <img src="docs/screenshots/mega-man-9.png" width="45%" alt="Mega Man 9's LIST page: the eight Robot Masters with their weapons, Concrete Man ticked, and Dr. Wily">
  <img src="docs/screenshots/mega-man-x8.png" width="45%" alt="Mega Man X8's LIST page: the eight Mavericks, Sigma and Lumine">
</p>

The page as `tests/pack_preview.js` renders it (`PREVIEW_SCALE=2`, 620x540, Modern Slate), with one tick tapped in Mega
Man 9. There is no game frame: these games are not emulated.

## What works now
- **LIST**: Mega Man 9, 10, 11: the eight Robot Masters, each with the weapon it gives, and Dr. Wily. X7: the eight
  Mavericks, Red and Sigma. X8: the eight Mavericks, Sigma and Lumine. Command Mission: the seven party members and
  the end of the story. Network Transmission: the end of the story.

## Not written yet
- Network Transmission's Navis and chips, Command Mission's bosses and items, and the X games' weapons and armor parts.
  The names here are written by hand from general knowledge of the games; nothing is copied from the games or from wikis.

## Checking
- `node tests/pack_preview.js packs/mmcl GAME - OUTDIR 620 540` renders each game's page (`-`: no RAM, as a checklist
  game runs); all seven games pass in all five themes (`PREVIEW_THEME`): no page errors, nothing cut off, no requests off
  the page. `--tap=list:.ticks>*:nth-child(2)` checked that a tap ticks an entry and the count follows.

Fan-made and unofficial; not affiliated with Capcom. No game files are included.

# Golden Sun pack: memory notes

Nothing is read from the games yet. Every page is ticked by hand until the base app has GBA and DS cores and the
addresses below are found and checked the same way as Mega Man X's (`docs/RAM_X1.md`).

## The ROMs

| id | Game | System | Code | Header title |
|---|---|---|---|---|
| 1 | Golden Sun (USA, Europe) | GBA | `AGSE` (0xAC) | `Golden_Sun_A` (0xA0) |
| 2 | Golden Sun: The Lost Age (USA, Europe) | GBA | `AGFE` (0xAC) | `GOLDEN_SUN_B` (0xA0) |
| 3 | Golden Sun: Dark Dawn (USA, Australia) | DS | `BO5E` (0x0C) | `GOLDENSUN_DD` (0x00) |

They are listed under `later` in `pack.json`. Move them to `games` once the base can run them; the app ignores `later`.

## Where the memory will come from

- **GBA** (Golden Sun, The Lost Age): mGBA, with offsets in the RetroAchievements layout: 0x00000-0x07FFF IWRAM,
  0x08000-0x47FFF EWRAM (see `docs/PLAN_NES_GBA.md`, being written in the Final Fantasy work).
- **DS** (Dark Dawn): not planned yet (melonDS is the likely core). Main RAM is 4 MB at 0x02000000; the plan's
  per-system region table leaves room for it.

## What to look for first

1. Djinn owned: likely bit fields per character and element in the two GBA games (not checked). One bit per Djinni would let
   the DJINN page tick itself, and the summon list follow.
2. Story flags: one per MAP place, so the title bar can show the next place without ticking.
3. The current map or area number, for "you are here" on MAP.
4. Party HP and PP, and the enemy's HP in battle, for a live card like Mega Man X's boss bar.
5. Field Psynergy items held (bag contents) for the Psynergy list.

Find each with ⚙ → DEBUG: snapshot, do one thing in the game (catch a Djinni, enter a town), show changes, repeat.
The RetroAchievements sets for these games already name many such addresses, which is a quick way to get leads;
check each one in the game before using it.

#!/bin/bash
# Every theme on every built-in pack's pages (docs/PLAN_THEMES.md on the plans branch): tests/pack_preview.js for each
# pack in app/pack.json, in each theme, on the Retroid Pocket Duo's second screen (620x540 CSS px) and in the one-screen
# drawer of the Retroid Pocket 5 (403x540), with the test memory of tests/*_fixture.py and packs/*/tests/fixture.py where a
# pack has one (zeros otherwise). Prints one line per run and fails if any page had errors or anything was cut off.
# Stage the app first: PACK_DIR=app PACK=app tools/stage_pack.sh. Needs Playwright. GPL-3.0-or-later.
# usage: tests/theme_matrix.sh OUTDIR [theme ...]
set -u
ROOT=$(cd "$(dirname "$0")/.." && pwd); cd "$ROOT"
OUT=${1:?usage: tests/theme_matrix.sh OUTDIR [theme ...]}; shift
THEMES=${*:-gothic pixel neon grimoire slate sticker hunter crystal visor adventurer weyard}
F=$OUT/fixtures; mkdir -p "$F"
for x in crash digimon re sf spyro; do python3 tests/${x}_fixture.py "$F" >/dev/null; done
python3 packs/zelda/tests/fixture.py "$F" >/dev/null; python3 packs/castlevania/tests/fixture.py "$F" >/dev/null
# pack, game, memory ("-" for zeros), extra arguments
RUNS="mm 2 -
ff 1 -
sf 2 $F/sf2.ram --rom=$F/sf2.md
mmx 1 -
mmbn 1 -
castlevania 3 $F/aos.ram
gs 1 -
spyro 3 $F/spyro3.ram
crash 1 $F/crash1.ram
digimon 1 $F/digimon.ram
re 2 $F/re2.ram
zelda 1 $F/la.ram
zelda 2 $F/ages.ram"
JOBS=$OUT/jobs; : > "$JOBS"
for t in $THEMES; do for size in 620x540 403x540; do
  while read -r p g m extra; do
    echo "$t ${size%x*} ${size#*x} $p $g $m ${extra:-}" >> "$JOBS"
  done <<< "$RUNS"
done; done
run() {
  set -- $1
  local t=$1 w=$2 h=$3 p=$4 g=$5 m=$6 extra=${7:-} d="$OUT/$1-$2/$4-$5"
  local log; log=$(PREVIEW_THEME=$t node tests/pack_preview.js packs/$p $g $m "$d" $w $h $extra 2>&1)
  local cut; cut=$(echo "$log" | sed -n '/cut off:/,/^[a-z]/p' | grep -c '^  ')
  local err; err=$(echo "$log" | grep -c "page errors: none")
  printf '%-9s %sx%s %-12s game %-2s %s, %s\n' "$t" "$w" "$h" "$p" "$g" "$([ "$err" = 1 ] && echo 'no errors' || echo 'ERRORS')" "$([ "$cut" = 0 ] && echo 'nothing cut off' || echo "$cut cut off")"
  echo "$log" > "$d.log"
}
export -f run; export OUT
xargs -P 4 -I{} bash -c 'run "$@"' _ {} < "$JOBS" | sort | tee "$OUT/summary.txt"
! grep -q -E "ERRORS|[0-9]+ cut off" "$OUT/summary.txt"

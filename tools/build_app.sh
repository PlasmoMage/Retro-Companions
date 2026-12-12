#!/bin/bash
# Builds the one app, Retro Companions (app/pack.json; docs/PLAN_ONE_APP.md): the library and every system in its "systems".
#   NEW_KEY=1 tools/build_app.sh   first build ever: makes tools/retrocompanions.keystore (+ .pass); keep both, out of git
#   tools/build_app.sh             every build after that
# Writes "out/Retro Companions X.Y.apk". The per-series apps still build with PACK=NAME tools/build_apk.sh.
ROOT=$(cd "$(dirname "$0")/.." && pwd)
PACK=app PACK_DIR=$ROOT/app exec "$ROOT/tools/build_apk.sh"

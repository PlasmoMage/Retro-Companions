#!/bin/bash
# Puts the shell (assets/) and one game pack (packs/$PACK) together in out/stage/$PACK: assets/ for the APK and res/ (the
# pack's icons plus a generated app name). Prints the pack's settings as shell lines for build_apk.sh to eval.
# Usage: PACK=mmx tools/stage_pack.sh    See docs/TEMPLATE.md.
# PACK_DIR=app PACK=app stages the one app instead (app/pack.json: "library", "systems", "manifest").
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
PACK=${PACK:-mmx}
P=${PACK_DIR:-$ROOT/packs/$PACK}
[ -f "$P/pack.json" ] || { echo "no pack at $P (packs/NAME/pack.json)" >&2; exit 1; }
S=$ROOT/out/stage/$PACK; rm -rf "$S"; mkdir -p "$S/assets" "$S/res/values"
cp "$ROOT"/assets/* "$S/assets/"
# everything in the pack folder except res/, docs/, tests/ and pack docs goes into assets/ next to the shell
(cd "$P" && find . -type f ! -path './res/*' ! -path './docs/*' ! -path './tests/*' ! -name '*.md' ! -name 'AndroidManifest.xml' -exec cp --parents {} "$S/assets/" \;)
cp -r "$ROOT/res/." "$S/res/"                          # the shell's plain icon, unless the pack has its own
[ -d "$P/res" ] && cp -r "$P/res/." "$S/res/"
python3 - "$P/pack.json" "$S" "$ROOT" "$P" <<'PY'
import json, sys, html, shlex, os
p = json.load(open(sys.argv[1])); s = sys.argv[2]; root = sys.argv[3]; pdir = sys.argv[4]
for k in ('name', 'appId', 'version', 'games'):
    if k not in p: sys.exit('pack.json needs "%s"' % k)
if not p.get('library') and any(g.get('system') == 'gb' for g in p['games']):
    # Game Boy games play in the one app only (Rom.identify has no GB): a per-series app is built without them
    p['games'] = [g for g in p['games'] if g.get('system') != 'gb']
    json.dump(p, open(s + '/assets/pack.json', 'w'), indent=2)
    print('note: the Game Boy games are left out of this per-series app (one app only)', file=sys.stderr)
idx = s + '/assets/index.html'
tags = ''.join('<script src="%s"></script>\n' % html.escape(f) for f in p.get('scripts', ['game.js']))
import os
if os.path.exists(s + '/assets/style.css'): tags = '<link rel="stylesheet" href="style.css">\n' + tags
t = open(idx).read()
assert '<!--PACK-->' in t
if p.get('library'):
    # the one app: its page may run no inline script (LinkActivity.CSP), so packhost.js starts the shell; and the packs it
    # carries go in assets/packs/ID/ (each folder's own files, as a downloaded pack would have them)
    assert '<script>SHELL.start();</script>\n' in t
    t = t.replace('<script>SHELL.start();</script>\n', '')
    import shutil
    for pid in p.get('packs', []):
        src, dst = os.path.join(root, 'packs', pid), os.path.join(s, 'assets', 'packs', pid)
        if json.load(open(os.path.join(src, 'pack.json'))).get('id') != pid: sys.exit('packs/%s/pack.json needs "id": "%s"' % (pid, pid))
        shutil.copytree(src, dst, ignore=lambda d, names: [n for n in names if n.endswith('.md') or n == 'preview.json' or (d == src and n in ('res', 'docs', 'tests'))])
open(idx, 'w').write(t.replace('<!--PACK-->\n', tags))
open(s + '/res/values/strings.xml', 'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <string name="app_name">%s</string>\n</resources>\n'
    % html.escape(p['name']).replace("'", "\\'"))
maj, mi = (p['version'].split('.') + ['0'])[:2]
# the systems the pack's games run on: build_apk.sh packs only their cores
# (the one app plays any ROM of its "systems")
systems = sorted(set(p['systems'] if p.get('library') else [g.get('system', 'snes') for g in p['games'] if g.get('system') != 'checklist']))
bad = [x for x in systems if x not in ('snes', 'nes', 'gba', 'nds', 'md', 'psx') + (('gb', 'n64', 'psp', 'gc', 'wii') if p.get('library') else ())]   # Game Boy, N64, PSP, GameCube, Wii: one app only (Rom.identify has none of them)
if bad: sys.exit('pack.json: unknown system %s' % bad)
for k, v in (('PACK_NAME', p['name']), ('APP_ID', p['appId']), ('VER', p['version']), ('CODE', str(int(maj) * 1000 + int(mi))),
             ('KEY', p.get('keystore', p['appId'].split('.')[-1])), ('STAGE', s), ('SYSTEMS', ' '.join(systems)),
             ('MANIFEST', os.path.join(pdir, p['manifest']) if 'manifest' in p else root + '/AndroidManifest.xml')):
    print('%s=%s' % (k, shlex.quote(v)))
PY

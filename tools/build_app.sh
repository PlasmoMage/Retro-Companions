#!/bin/bash
# Builds the one app, Retro Companions (app/pack.json; docs/PLAN_ONE_APP.md), or a franchise app made from it.
#   tools/build_app.sh                          the all-in-one app: the library and every system in app/pack.json "systems"
#   tools/build_app.sh franchises/megaman.json  a franchise app: the same app with only that file's packs built in, only
#                                               the cores of its systems, a library that lists only those systems, and a
#                                               pack screen and catalog that show only its packs (franchises/README.md)
#   NEW_KEY=1 ...                               first build ever of an app: makes tools/KEYSTORE.keystore (+ .pass); keep
#                                               both, out of git
# Writes "out/<name> X.Y.apk". The per-series apps still build with PACK=NAME tools/build_apk.sh.
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd)
[ $# -eq 0 ] && PACK=app PACK_DIR=$ROOT/app exec "$ROOT/tools/build_apk.sh"
F=$(cd "$(dirname "$1")" && pwd)/$(basename "$1")
[ -f "$F" ] || { echo "no franchise file $1" >&2; exit 1; }
N=$(basename "$F" .json)
[[ "$N" =~ ^[a-z0-9-]{1,32}$ ]] || { echo "a franchise file is named a-z 0-9 -, e.g. franchises/megaman.json" >&2; exit 1; }
D=$ROOT/out/franchise/$N
python3 - "$ROOT" "$F" "$D" <<'PY'
# out/franchise/NAME: app/ with pack.json made from app/pack.json and the franchise file
import json, os, re, shutil, sys
root, ffile, d = sys.argv[1:]
f, app = json.load(open(ffile)), json.load(open(os.path.join(root, 'app', 'pack.json')))
for k in ('name', 'appId', 'version', 'keystore', 'packs', 'systems'):
    if k not in f: sys.exit('%s needs "%s"' % (ffile, k))
if not re.fullmatch(r'[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+', f['appId']) or f['appId'] == app['appId']:
    sys.exit('%s: "appId" must be a new application id, not %s' % (ffile, app['appId']))
if not re.fullmatch(r'[0-9]+\.[0-9]+', f['version']): sys.exit('%s: "version" is MAJOR.MINOR' % ffile)
if not re.fullmatch(r'[a-z0-9]+', f['keystore']) or f['keystore'] == app['keystore']:
    sys.exit('%s: "keystore" must be its own (a-z 0-9), not %s' % (ffile, app['keystore']))
if f.get('theme', 'slate') not in ('gothic', 'pixel', 'neon', 'grimoire', 'slate', 'sticker', 'hunter', 'crystal', 'visor', 'adventurer', 'weyard'):
    sys.exit('%s: "theme" is gothic, pixel, neon, grimoire, slate, sticker, hunter, crystal, visor, adventurer or weyard (assets/themes.css)' % ffile)
# Themes.java: one edge-tab and one shade colour per theme (FF 0.10-0.12 started without them for Crystal Menu)
tj = open(os.path.join(root, 'src', 'com', 'plasmomage', 'mmxcompanion', 'Themes.java')).read()
nj = [len(re.findall(r'"[a-z]+"|0x[0-9A-F]{8}', re.search(r'%s = \{([^}]*)\}' % k, tj).group(1))) for k in ('IDS', 'HANDLE', 'SCRIM')]
if len(set(nj)) != 1: sys.exit('Themes.java: IDS, HANDLE and SCRIM must be the same length, not %s' % nj)
bad = [s for s in f['systems'] if s not in app['systems']]
if bad: sys.exit('%s: the one app has no core for %s' % (ffile, bad))
ids = f['packs']
if not all(re.fullmatch(r'[a-z0-9\-]{1,32}', i) for i in ids): sys.exit('%s: pack ids are a-z 0-9 -' % ffile)
built = []
for i in ids:                                    # packs not made yet are left out of the APK, but the catalog may bring them
    pj = os.path.join(root, 'packs', i, 'pack.json')
    if not os.path.exists(pj): print('note: no packs/%s yet: not built in (it can come from the catalog later)' % i, file=sys.stderr); continue
    p = json.load(open(pj))
    if p.get('id') != i: sys.exit('packs/%s/pack.json needs "id": "%s"' % (i, i))
    need = sorted(set(g.get('system', 'snes') for g in p['games']) - {'checklist'} - set(f['systems']))
    if need: sys.exit('packs/%s has games on %s, which %s does not list in "systems"' % (i, need, ffile))
    built.append(i)
if os.path.exists(d): shutil.rmtree(d)
shutil.copytree(os.path.join(root, 'app'), d, ignore=lambda p, n: [x for x in n if x.endswith('.md') or (p == os.path.join(root, 'app') and x in ('res', 'pack.json'))])
icon = f.get('icon')                             # a folder with mipmap-*/ic_launcher.png; none: the one app's icon
shutil.copytree(os.path.join(os.path.dirname(ffile), icon) if icon else os.path.join(root, 'app', 'res'), os.path.join(d, 'res'))
out = dict(app)
out.update({'name': f['name'], 'appId': f['appId'], 'version': f['version'], 'keystore': f['keystore'],
            'agent': f.get('agent', re.sub(r'[^A-Za-z0-9]', '', f['name'])), 'tagline': f.get('tagline', 'Fan-made and unofficial'),
            'systems': f['systems'], 'packs': built, 'onlyPacks': ids, 'theme': f.get('theme', app.get('theme', 'slate'))})
json.dump(out, open(os.path.join(d, 'pack.json'), 'w'), indent=2)
print('%s %s (%s): packs %s, systems %s' % (f['name'], f['version'], f['appId'], ' '.join(built) or '(none built in)', ' '.join(f['systems'])), file=sys.stderr)
PY
PACK=franchise-$N PACK_DIR=$D exec "$ROOT/tools/build_apk.sh"

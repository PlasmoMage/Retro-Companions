#!/usr/bin/env bash
# Builds the zips of the one app's companion packs and writes their entries in catalog.json (docs/PLAN_ONE_APP.md, step 4).
#   tools/catalog.sh TAG ID...      e.g. tools/catalog.sh packs spyro
# TAG is the release that holds the zips: "packs", the standing release for pack zips, from 0.8 on (the zips released
# with 0.6 and 0.7 moved there unchanged; Spyro 0.1 stays on retro-companions-v0.8 until its next version). Zips are only ever added to it, never
# replaced: a changed pack needs a new version, and the script stops if a pack changed but kept its version. A pack that
# hasn't changed keeps its catalog entry and URL as they are, so no zip needs uploading for it.
# For each packs/ID it writes out/packs/pack-ID-VERSION.zip (the same files the app builds in: no *.md, no preview.json,
# no top-level res/, docs/ or tests/), and points the catalog at https://github.com/PlasmoMage/Retro-Companions/releases/download/TAG/
# with the zip's size and sha256. Attach the zips to the release TAG with those exact names, then commit catalog.json to
# main: the app reads it from there. The zips are built the same way every time (sorted, fixed dates), so a pack that
# hasn't changed keeps its sha256. MIN_APP (default: app/pack.json's version code) is the oldest app that may install them.
# GPL-3.0-or-later.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
[ $# -ge 2 ] || { echo "usage: tools/catalog.sh TAG ID..." >&2; exit 1; }
TAG=$1; shift
mkdir -p "$ROOT/out/packs"
python3 - "$ROOT" "$TAG" "${MIN_APP:-}" "$@" <<'PY'
import hashlib, json, os, re, sys, zipfile
root, tag, min_app, ids = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
app = json.load(open(os.path.join(root, 'app', 'pack.json')))
files_url = app['catalogFiles']
maj, mi = (app['version'].split('.') + ['0'])[:2]
min_app = int(min_app) if min_app else int(maj) * 1000 + int(mi)
if not re.fullmatch(r'[A-Za-z0-9._\-]{1,64}', tag): sys.exit('bad tag: ' + tag)
cat_path = os.path.join(root, 'catalog.json')
cat = json.load(open(cat_path)) if os.path.exists(cat_path) else {'format': 1, 'packs': []}
path_ok = re.compile(r'[A-Za-z0-9_.\-/]+')
for pid in ids:
    src = os.path.join(root, 'packs', pid)
    p = json.load(open(os.path.join(src, 'pack.json')))
    if p.get('id') != pid: sys.exit('packs/%s/pack.json needs "id": "%s"' % (pid, pid))
    ver = p['version']
    names = []
    for d, dirs, fs in os.walk(src):
        rel = os.path.relpath(d, src)
        if rel.split(os.sep)[0] in ('res', 'docs', 'tests'): continue   # the pack's icon, pictures and test scripts stay out
        for f in fs:
            if f.endswith('.md') or f == 'preview.json': continue
            r = os.path.normpath(os.path.join(rel, f)).replace(os.sep, '/')
            if not path_ok.fullmatch(r): sys.exit('packs/%s: a file name the app refuses: %s' % (pid, r))
            names.append(r)
    names.sort()
    zname = 'pack-%s-%s.zip' % (pid, ver)
    zpath = os.path.join(root, 'out', 'packs', zname)
    with zipfile.ZipFile(zpath, 'w', zipfile.ZIP_DEFLATED) as z:
        for r in names:
            i = zipfile.ZipInfo(r, (1980, 1, 1, 0, 0, 0)); i.external_attr = 0o644 << 16; i.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(i, open(os.path.join(src, r), 'rb').read())
    data = open(zpath, 'rb').read()
    if len(data) > 8 << 20: sys.exit('%s is over 8 MB, the most the app downloads' % zname)
    keys = ('crc32', 'serial', 'code', 'header', 'region')               # as Packs.plays matches them
    games = [dict([('system', g.get('system', 'snes'))] + [(k, g[k]) for k in keys if k in g and g[k] != ''] + [('name', g.get('name', ''))])
             for g in p['games'] if g.get('crc32') or g.get('serial') or g.get('header') or g.get('code')]
    if p.get('checklist'):                                               # games with no ROM (Packs.listGame)
        games += [{'system': 'checklist', 'name': g.get('name', ''), 'label': g.get('label', ''), 'id': g['id']}
                  for g in p['games'] if g.get('system') == 'checklist']
    old = next((e for e in cat['packs'] if e['id'] == pid), {})
    sha = hashlib.sha256(data).hexdigest()
    if old.get('version') == ver and old.get('sha256') == sha:
        print('%s unchanged at %s: its entry stays, nothing to upload' % (pid, old['url'])); continue
    if old.get('version') == ver:
        sys.exit('packs/%s changed but its version is still %s: raise "version" in its pack.json' % (pid, ver))
    e = {'id': pid, 'name': p.get('catalogName', old.get('name', p['name'])), 'version': ver,
         'about': p.get('about', old.get('about', '')), 'url': files_url + tag + '/' + zname,
         'size': len(data), 'sha256': sha, 'minApp': min_app,
         'writesMemory': bool(p.get('writesMemory', False)), 'games': games}
    if p.get('checklist'): e['checklist'] = True
    cat['packs'] = [x for x in cat['packs'] if x['id'] != pid] + [e]
    print('%s  %7d  %s  -> attach to release %s' % (e['sha256'], e['size'], zpath, tag))
cat['packs'].sort(key=lambda x: x['id'])
with open(cat_path, 'w') as f:
    json.dump(cat, f, indent=2, ensure_ascii=False); f.write('\n')
print('wrote', cat_path)
PY

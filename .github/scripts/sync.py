#!/usr/bin/env python3
"""Port lecture content from the old Medicosis repo into Easy Medicine.

Runs inside GitHub Actions (.github/workflows/sync.yml). For every lecture page in
the old repo it keeps a content hash in .github/sync-state.json, so a page is only
re-written when the old file actually changed. Ported pages get our branding, our
theme attributes, our stylesheet and our scripts; the sweeps then run over the
build and the job fails instead of pushing anything that still smells of the old
site.

  python3 .github/scripts/sync.py            # normal run
  SYNC_FORCE=1 python3 .github/scripts/sync.py   # ignore the state, re-port everything
"""
import base64
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

SOURCE = os.environ.get('SOURCE_REPO', 'https://github.com/y239884-sudo/med-files.git')
SITE = 'https://mostafaelshazly052.github.io/easy-medicine'
OWNER = 'Mostafa Elshazly'

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SCRIPTS = os.path.join(ROOT, '.github', 'scripts')
STATE_PATH = os.path.join(ROOT, '.github', 'sync-state.json')
LECTURES = os.path.join(ROOT, 'lectures')

# things the old pages reference that are ours, not theirs
OURS = {'askai.js', 'intro.js', 'em-lecture.css', 'manifest.webmanifest', 'app.js', 'app.css'}


def sha(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def write(path, text):
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)


def load_json(path, default):
    try:
        return json.loads(read(path))
    except Exception:
        return default


def run(cmd, cwd=None):
    p = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    if p.returncode != 0:
        print(p.stdout)
        print(p.stderr)
        raise SystemExit('command failed: %s' % ' '.join(cmd))
    return p.stdout


# ---------------------------------------------------------------- transform

def pick_theme_attr(old):
    """Old pages use data-t or data-theme depending on the template; keep theirs."""
    if re.search(r'data-t[\s=\'"]', old) and not re.search(r'data-theme', old):
        return 'data-t'
    if re.search(r'data-theme', old):
        return 'data-theme'
    return 'data-t'


def humanise(name):
    stem = re.sub(r'\.html$', '', name)
    stem = re.sub(r'_Interactive$', '', stem)
    return stem.replace('_', ' ')


PRACTICAL = 'CVS_Practical_2027_Interactive.html'


def unpack_practical(wrapper, source):
    """Read the upstream split HTML as data, never execute its JS wrapper."""
    tags = re.findall(r'<script\b[^>]*>.*?</script>', wrapper, re.I | re.S)
    if (len(tags) < 3 or tags[0] != '<script>window.__CVSP=[];</script>'
            or tags[-1] != '<script>document.write(window.__CVSP.join(""));window.__CVSP=null;</script>'):
        raise SystemExit('CVS Practical: unrecognized split wrapper')
    parts = []
    for n, tag in enumerate(tags[1:-1], 1):
        name = 'CVS_Practical_2027_Part%d.js' % n
        if tag != '<script src="%s"></script>' % name or n > 80:
            raise SystemExit('CVS Practical: unexpected sidecar order or count')
        path = os.path.join(source, name)
        if not os.path.isfile(path) or os.path.getsize(path) > 512 * 1024:
            raise SystemExit('CVS Practical: missing or oversized sidecar')
        if not (m := re.fullmatch(r'window\.__CVSP\.push\(("(?:[^"\\]|\\.)*")\);\s*', read(path), re.S)):
            raise SystemExit('CVS Practical: sidecar is not a single data string')
        parts.append(json.loads(m[1]))
    text = ''.join(parts)
    if not re.match(r'<!doctype html>\s*<html\b', text, re.I) or not text.rstrip().endswith('</html>'):
        raise SystemExit('CVS Practical: assembled content is not a complete HTML document')

    # Only the recognized image map gets converted to separate, content-addressed
    # JPEGs. All actual HTML and JS then go through the normal publishing gates.
    image_map = re.compile(r'<script>const IMG=(\{[^{}]*\});const SL=(\{[^{}]*\});</script>')
    assets = {}

    def convert_images(raw_map):
        images = json.loads(raw_map)
        for key, value in images.items():
            if not re.fullmatch(r'[a-z][a-z0-9]{0,15}', key) or not isinstance(value, str):
                raise SystemExit('CVS Practical: invalid image entry')
            if not (data := re.fullmatch(r'data:image/jpeg;base64,([A-Za-z0-9+/]+={0,2})', value)):
                raise SystemExit('CVS Practical: image entry is not a JPEG data URL')
            b = base64.b64decode(data[1], validate=True)
            if not b.startswith(b'\xff\xd8\xff') or not b.endswith(b'\xff\xd9') or len(b) > 1024 * 1024:
                raise SystemExit('CVS Practical: invalid JPEG image')
            filename = 'cvs-practical-media/' + hashlib.sha256(b).hexdigest()[:24] + '.jpg'
            assets[filename] = b
            images[key] = filename
        return json.dumps(images, separators=(',', ':'))

    def replace_images(match):
        return '<script>const IMG=%s;const SL=%s;</script>' % (
            convert_images(match[1]), convert_images(match[2]))

    text, count = image_map.subn(replace_images, text)
    if count != 1 or not assets:
        raise SystemExit('CVS Practical: expected exactly one non-empty image map')
    # Honor the site's dark default, preserving the lecture's theme toggle.
    text = text.replace("const dark=th?th==='dark':(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches);",
                        "const dark=th!=='light';", 1)
    # The duplicate corner credit must not cover the reading area on phones.
    # Upstream shares a 'done' class with its flex-row completion control.
    # Keep answered quiz cards vertical so their choices don't run off-screen.
    text = text.replace('</style>', '.mq.done{display:block;font-size:inherit}\n'
                        '@media(max-width:640px){#corner{display:none}}\n</style>', 1)
    return text, assets


def transform(old, name, item, version, digest, current=''):
    title = item.get('title') or humanise(name)
    desc = item.get('desc') or ''
    page_url = '%s/lectures/%s' % (SITE, name)
    s = old

    # 1. dark by default, on whichever attribute this template keys off
    attr = pick_theme_attr(old)
    def html_tag(m):
        attrs = re.sub(r'\s*data-(?:t|theme|th)="[^"]*"', '', m.group(1))
        return '<html%s %s="dark">' % (attrs, attr)
    s = re.sub(r'<html([^>]*)>', html_tag, s, count=1)

    # 2. head: title, social tags, icons, our stylesheet
    s = re.sub(r'<title>[^<]*</title>', '<title>%s · Easy Medicine</title>' % title, s, count=1)
    s = re.sub(r'(<meta property="og:site_name" content=")[^"]*(")',
               lambda m: m.group(1) + 'Easy Medicine' + m.group(2), s, count=1)
    s = re.sub(r'(<meta property="og:title" content=")[^"]*(")',
               lambda m: m.group(1) + title + m.group(2), s, count=1)
    s = re.sub(r'(<meta name="twitter:title" content=")[^"]*(")',
               lambda m: m.group(1) + title + m.group(2), s, count=1)
    for prop in ('og:description',):
        s = re.sub(r'(<meta property="%s" content=")[^"]*(")' % prop,
                   lambda m: m.group(1) + desc + m.group(2), s, count=1)
    s = re.sub(r'(<meta name="twitter:description" content=")[^"]*(")',
               lambda m: m.group(1) + desc + m.group(2), s, count=1)
    s = re.sub(r'(<meta property="og:url" content=")[^"]*(")',
               lambda m: m.group(1) + page_url + m.group(2), s, count=1)
    s = re.sub(r'(<meta property="og:image" content=")[^"]*(")',
               lambda m: m.group(1) + SITE + '/og.png' + m.group(2), s, count=1)
    s = re.sub(r'(<meta name="twitter:image" content=")[^"]*(")',
               lambda m: m.group(1) + SITE + '/og.png' + m.group(2), s, count=1)
    s = re.sub(r'(<meta property="og:image:alt" content=")[^"]*(")',
               lambda m: m.group(1) + 'Easy Medicine' + m.group(2), s, count=1)

    # drop the old site's icons and manifest, install ours
    s = re.sub(r'\s*<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>\s*\n?', '\n', s)
    icons = ('<link rel="icon" type="image/png" sizes="192x192" href="../icon-192.png">\n'
             '<link rel="apple-touch-icon" href="../apple-touch-icon.png">\n'
             '<link rel="manifest" href="../manifest.webmanifest">\n')
    if '<meta property="og:type"' in s:
        s = s.replace('<meta property="og:type"', icons + '<meta property="og:type"', 1)
    else:
        s = s.replace('</head>', icons + '</head>', 1)

    css = '<link rel="stylesheet" href="em-lecture.css?v=%s">' % version
    if 'em-lecture.css' not in s:
        s = s.replace('</head>', css + '</head>', 1)

    # 3. byline and theme storage key
    s = re.sub(r'Prepared by\s+<b>\s*Yahya Ali\s*</b>', 'by <b>%s</b>' % OWNER, s)
    s = re.sub(r'Prepared by\s+Yahya Ali', 'by %s' % OWNER, s)
    s = s.replace('Yahya Ali', OWNER)
    s = re.sub(r'localStorage\.(set|get)Item\("t"', r'localStorage.\1Item("em-theme"', s)

    # keep our storage key names: m0 -> em-think-m0 and so on, using the keys the
    # page already has so nobody's saved ticks and theme are lost
    have = set(re.findall(r'["\'](em-[A-Za-z0-9_-]+)["\']', current))

    def map_key(m):
        key = m.group(3)
        if key.startswith('em-'):
            return m.group(0)
        for cand in sorted(have):
            if cand == 'em-' + key or cand.endswith('-' + key):
                return m.group(1) + m.group(2) + cand + m.group(2)
        return m.group(1) + m.group(2) + 'em-' + key + m.group(2)

    s = re.sub(r'(\b(?:store|safeGet|safeSet|getItem|setItem)\s*\(\s*)(["\'])([A-Za-z0-9_-]{1,40})\2', map_key, s)

    # 4. our scripts
    s = re.sub(r'<script src="(?:\.\./)?askai\.js\?v=[^"]*"', '<script src="../askai.js?v=%s"' % version, s)
    if '../intro.js' not in s:
        s = s.replace('<script src="../askai.js', '<script src="../intro.js?v=%s"></script>\n<script src="../askai.js' % version, 1)

    # Some upstream lectures have no Ask AI anchor at all. Establish the
    # canonical tags before the sweep whether upstream supplied one or not.
    if '<script src="../askai.js?' not in s:
        tags = ('<script src="../intro.js?v=%s"></script>\n' % version
                if '../intro.js' not in s else '')
        tags += '<script src="../askai.js?v=%s" defer></script>\n' % version
        s = s.replace('</body>', tags + '</body>', 1)

    # 5. provenance: which old file this page came from
    s = re.sub(r'\s*<meta name="em-synced"[^>]*>', '', s)
    s = s.replace('</head>', '<meta name="em-synced" content="%s"></head>' % digest[:16], 1)

    return s


def references(html):
    """Local files this page pulls in, as plain names."""
    out = []
    for m in re.finditer(r'(?:src|href)="([^"#?]+)', html):
        ref = m.group(1)
        if ref.startswith(('http://', 'https://', 'data:', 'mailto:', '//')):
            continue
        ref = os.path.basename(ref)
        if ref and ref not in OURS and ref not in out:
            out.append(ref)
    return out


# ---------------------------------------------------------------- files.json

def merge_files_json(old_meta, version):
    """Add lecture files that the old site has and we do not list yet."""
    path = os.path.join(ROOT, 'files.json')
    raw = read(path)
    ours = json.loads(raw)
    listed = set()
    for mod in ours.get('modules', []):
        for sub in mod.get('subjects', []):
            for it in sub.get('items', []):
                listed.add(os.path.basename(it.get('file', '')))

    added = []
    for mod_old in old_meta.get('modules', []):
        for sub_old in mod_old.get('subjects', []):
            for it_old in sub_old.get('items', []):
                fname = os.path.basename(it_old.get('file', ''))
                if not fname or fname in listed:
                    continue
                if not os.path.exists(os.path.join(LECTURES, fname)):
                    continue
                placed = False
                for mod in ours.get('modules', []):
                    if mod.get('id') != mod_old.get('id'):
                        continue
                    if fname == PRACTICAL and mod.get('id') == 'cvs' and sub_old.get('id') == 'practical':
                        subs = mod.setdefault('subjects', [])
                        if not any(s.get('id') == 'practical' for s in subs):
                            subs.append({'id': 'practical', 'title': 'Practical', 'icon': 'heart',
                                         'accent': '#7a3d5e', 'items': []})
                    for sub in mod.get('subjects', []):
                        if sub.get('id') != sub_old.get('id'):
                            continue
                        item = dict(it_old)
                        item['file'] = 'lectures/' + fname
                        sub.setdefault('items', []).append(item)
                        placed = True
                        added.append((fname, mod.get('title'), sub.get('title')))
                if not placed:
                    added.append((fname, None, None))

    if any(f == PRACTICAL and subject == 'Practical' for f, _, subject in added):
        route = os.path.join(ROOT, 'cvs', 'practical', 'index.html')
        if not os.path.exists(route):
            template = read(os.path.join(ROOT, 'cvs', 'biochemistry', 'index.html'))
            template = template.replace('Biochemistry · CVS', 'Practical · CVS')
            template = template.replace('/cvs/biochemistry/', '/cvs/practical/')
            template = re.sub(r'</script>></script>', '</script>\n', template)
            os.makedirs(os.path.dirname(route), exist_ok=True)
            write(route, template)

    if added:
        compact = '\n' not in raw
        if compact:
            write(path, json.dumps(ours, ensure_ascii=False, separators=(',', ':')))
        else:
            write(path, json.dumps(ours, ensure_ascii=False, indent=2) + '\n')
    return added


# ---------------------------------------------------------------- gates

def gate(cmd, label):
    p = subprocess.run([sys.executable] + cmd, cwd=ROOT, capture_output=True, text=True)
    out = (p.stdout or '') + (p.stderr or '')
    print('---- %s ----' % label)
    print(out.strip()[-4000:])
    return p.returncode == 0


def main():
    version = load_json(os.path.join(ROOT, 'version.json'), {}).get('v', '')
    if not version:
        raise SystemExit('no version.json')

    state = load_json(STATE_PATH, {'files': {}})
    known = state.setdefault('files', {})
    force = os.environ.get('SYNC_FORCE') == '1'
    only = os.environ.get('SYNC_ONLY', '').strip()

    tmp = tempfile.mkdtemp(prefix='old-site-')
    try:
        run(['git', 'clone', '--depth', '1', '--quiet', SOURCE, tmp])
        old_meta = load_json(os.path.join(tmp, 'files.json'), {})
        old_items = {}
        for mod in old_meta.get('modules', []):
            for sub in mod.get('subjects', []):
                for it in sub.get('items', []):
                    old_items[os.path.basename(it.get('file', ''))] = it

        pages = sorted(f for f in os.listdir(tmp) if f.endswith('_Interactive.html'))
        changed, new_pages = [], []

        for name in pages:
            if only and only != name:
                continue
            raw = read(os.path.join(tmp, name))
            digest = sha(raw)
            assets = {}
            if name == PRACTICAL:
                raw, assets = unpack_practical(raw, tmp)
                digest = sha(raw)  # includes each image's content-addressed path
            target = os.path.join(LECTURES, name)
            media_exists = all(os.path.isfile(os.path.join(LECTURES, rel)) for rel in assets)
            if not force and not only and known.get(name) == digest and os.path.exists(target) and media_exists:
                continue
            current = read(target) if os.path.exists(target) else ''
            text = transform(raw, name, old_items.get(name, {}), version, digest, current)
            if not os.path.exists(target):
                new_pages.append(name)
            write(target, text)
            for rel, contents in assets.items():
                media = os.path.join(LECTURES, rel)
                if not os.path.exists(media):
                    os.makedirs(os.path.dirname(media), exist_ok=True)
                    with open(media, 'wb') as f:
                        f.write(contents)
            known[name] = digest
            changed.append('lectures/' + name)

        # sidecar data files the pages pull in (question banks, maps, styles)
        for name in pages:
            if only and only != name:
                continue
            for ref in references(read(os.path.join(LECTURES, name))):
                src = os.path.join(tmp, ref)
                if not os.path.isfile(src):
                    continue
                raw = read(src)
                digest = sha(raw)
                if not force and known.get(ref) == digest and os.path.exists(os.path.join(LECTURES, ref)):
                    continue
                write(os.path.join(LECTURES, ref), raw)
                known[ref] = digest
                changed.append('lectures/' + ref)

        added = merge_files_json(old_meta, version)
        write(STATE_PATH, json.dumps(state, indent=2, ensure_ascii=False, sort_keys=True) + '\n')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    print('changed: %d file(s)' % len(changed))
    for c in changed:
        print('  ', c)
    for fname, mod, sub in added:
        print('  files.json: +%s' % fname + (' (%s / %s)' % (mod, sub) if mod else '  NEEDS PLACEMENT'))

    ok = True
    ok &= gate([os.path.join(SCRIPTS, 'sweep_intro_tag.py'), ROOT], 'intro tag sweep')
    ok &= gate([os.path.join(SCRIPTS, 'sweep_questions_tag.py'), ROOT], 'questions tag sweep')
    ok &= gate([os.path.join(SCRIPTS, 'sweep_credits.py'), ROOT], 'credits sweep')
    ok &= gate([os.path.join(SCRIPTS, 'sweep_old_site.py'), ROOT], 'old-site sweep')
    if not ok:
        print('SWEEPS FAILED - not pushing')
        return 1

    unplaced = [a for a in added if a[1] is None]
    if unplaced:
        print('NEW FILE NEEDS A HOME IN files.json: %s' % ', '.join(a[0] for a in unplaced))
    return 0


if __name__ == '__main__':
    sys.exit(main())

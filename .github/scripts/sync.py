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

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gate_credentials import scan_file as credential_hits, scan_file_parts as credential_parts

SOURCE = os.environ.get('SOURCE_REPO', 'https://github.com/y239884-sudo/med-files.git')
SITE = 'https://mostafaelshazly052.github.io/easy-medicine'
OWNER = 'Mostafa Elshazly'

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SCRIPTS = os.path.join(ROOT, '.github', 'scripts')
STATE_PATH = os.path.join(ROOT, '.github', 'sync-state.json')
LECTURES = os.path.join(ROOT, 'lectures')

# things the old pages reference that are ours, not theirs
OURS = {'askai.js', 'intro.js', 'em-lecture.css', 'manifest.webmanifest', 'app.js', 'app.css',
        'sync.js', 'home.js'}  # old-site chrome: a device-sync helper with a hardcoded
                                # API key, and a home button that points at a page we
                                # do not have. Our own navigation replaces both.


def sha(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def read_bytes(path):
    with open(path, 'rb') as f:
        return f.read()


def is_text(path):
    """True when the file decodes as UTF-8, so we can rewrite it as text."""
    try:
        with open(path, encoding='utf-8') as f:
            f.read()
        return True
    except UnicodeDecodeError:
        return False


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
PRACTICAL_MEDIA = 'cvs-practical-media'

SPLIT_OPEN = re.compile(r'<script>window\.__([A-Z0-9_]+)=\[\];</script>')
SIDECAR_TAG = re.compile(r'<script src="([A-Za-z0-9_]+)_Part(\d+)\.js"></script>')
SIDECAR_PUSH = re.compile(r'window\.__([A-Z0-9_]+)\.push\(("(?:[^"\\]|\\.)*")\);\s*', re.S)
DATA_IMAGE = re.compile(r'data:image/(png|jpeg|gif|webp);base64,([A-Za-z0-9+/]+={0,2})')
IMAGE_MAGIC = {
    'png': (b'\x89PNG\r\n\x1a\n', None),
    'jpeg': (b'\xff\xd8\xff', b'\xff\xd9'),
    'gif': (b'GIF8', None),
    'webp': (b'RIFF', None),
}


def media_dir(name):
    """Where a lecture's separated pictures live, next to its page."""
    if name == PRACTICAL:
        return PRACTICAL_MEDIA
    stem = re.sub(r'\.html$', '', name)
    stem = re.sub(r'_Interactive$', '', stem)
    return stem.lower().replace('_', '-') + '-media'


def looks_like_image(kind, blob):
    head, tail = IMAGE_MAGIC[kind]
    if not blob.startswith(head) or (tail is not None and not blob.endswith(tail)):
        return False
    if kind == 'webp' and blob[8:12] != b'WEBP':
        return False
    return True


def extract_images(text, folder, label):
    """Embedded pictures become real, content-addressed files.

    A page that carries megabytes of base64 inside its own markup cannot be
    read or scanned as content, and a wrapper's sidecars look like packed
    payloads to the script gate. Separating the pictures leaves plain HTML and
    plain scripts, which then go through the normal gates.
    """
    assets = {}

    def repl(m):
        kind = m[1].lower()
        blob = base64.b64decode(m[2], validate=True)
        if len(blob) > 2 * 1024 * 1024 or not looks_like_image(kind, blob):
            raise SystemExit('%s: invalid %s image' % (label, kind))
        rel = '%s/%s.%s' % (folder, hashlib.sha256(blob).hexdigest()[:24],
                            'jpg' if kind == 'jpeg' else kind)
        assets[rel] = blob
        return rel

    text, count = DATA_IMAGE.subn(repl, text)
    if count:
        print('  %s: %d embedded image(s) separated' % (label, count))
    return text, assets


def unpack_split(wrapper, source, name):
    """Assemble a lecture the old site ships as one document split across sidecars.

    The wrapper only concatenates its parts with document.write, so the real
    page and its scripts stay invisible to the gates unless they are joined
    here. Returns None for an ordinary page.
    """
    tags = re.findall(r'<script\b[^>]*>.*?</script>', wrapper, re.I | re.S)
    if len(tags) < 3:
        return None
    opening = SPLIT_OPEN.fullmatch(tags[0].strip())
    if not opening:
        return None
    array = opening[1]
    closing = ('<script>document.write(window.__%s.join(""));'
               'window.__%s=null;</script>' % (array, array))
    ends = [i for i, t in enumerate(tags) if t.strip() == closing]
    if len(ends) != 1:
        raise SystemExit('%s: split wrapper without a single document.write' % name)
    sidecars = [t.strip() for t in tags[1:ends[0]]]
    first = SIDECAR_TAG.fullmatch(sidecars[0]) if sidecars else None
    if not first or first[2] != '1' or len(sidecars) > 80:
        raise SystemExit('%s: unexpected sidecar list' % name)
    stem = first[1]
    parts = []
    for n, tag in enumerate(sidecars, 1):
        if tag != '<script src="%s_Part%d.js"></script>' % (stem, n):
            raise SystemExit('%s: unexpected sidecar %r' % (name, tag[:80]))
        path = os.path.join(source, '%s_Part%d.js' % (stem, n))
        if not os.path.isfile(path) or os.path.getsize(path) > 512 * 1024:
            raise SystemExit('%s: missing or oversized sidecar %d' % (name, n))
        m = SIDECAR_PUSH.fullmatch(read(path))
        if not m or m[1] != array:
            raise SystemExit('%s: sidecar %d is not a single data string' % (name, n))
        parts.append(json.loads(m[2]))
    text = ''.join(parts)
    if not re.match(r'<!doctype html>\s*<html\b', text, re.I) or not text.rstrip().endswith('</html>'):
        raise SystemExit('%s: assembled content is not a complete HTML document' % name)
    return extract_images(text, media_dir(name), name)


def practical_finish(text):
    """CVS Practical keeps its own theme default and phone layout."""
    # Honor the site's dark default, preserving the lecture's theme toggle.
    text = text.replace("const dark=th?th==='dark':(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches);",
                        "const dark=th!=='light';", 1)
    # The duplicate corner credit must not cover the reading area on phones.
    # Upstream shares a 'done' class with its flex-row completion control.
    # Keep answered quiz cards vertical so their choices don't run off-screen.
    text = text.replace('</style>', '.mq.done{display:block;font-size:inherit}\n'
                        '@media(max-width:640px){#corner{display:none}}\n</style>', 1)
    return text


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

    # some old pages stop at their last script, with no closing body or html tag;
    # without them the tag sweeps have nowhere to anchor and the skin cannot be
    # placed reliably, so close the document here
    if '</body>' not in s:
        s = s.rstrip() + '\n</body>\n</html>\n'
    elif '</html>' not in s:
        s = s.rstrip() + '\n</html>\n'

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
    # drop links that load from another domain (web fonts and preconnects);
    # our skin ships its own fonts and the gate refuses foreign loads
    s = re.sub(r'\s*<link\b[^>]*href="https?://[^"]*"[^>]*>\s*\n?', '\n', s)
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

    # the old site's name never ships, not even inside a storage key or a meta
    # tag: newer pages namespace their saved progress as 'medicosis:...'
    s = s.replace('medicosis:', 'easymedicine:')
    s = s.replace('medicosis-version', 'easymedicine-version')

    # old-site chrome, not lecture content: sync.js carries a hardcoded third-party
    # API key and posts progress to Firestore, and home.js adds a home button that
    # points at a page this site does not have. Neither ships here.
    for helper in ('sync.js', 'home.js'):
        s = re.sub(r'\s*<script[^>]*src="(?:\.\./)?%s[^"]*"[^>]*>\s*</script>' % re.escape(helper),
                   '\n', s)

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

mirrored = []


def mirror_subject(mod_old, sub_old):
    """A subject the old site has and ours does not: copy its shape, no items."""
    subject = {k: sub_old[k] for k in ('id', 'title', 'icon', 'accent') if k in sub_old}
    if 'id' not in subject or 'title' not in subject:
        return None
    subject.setdefault('icon', 'heart')
    subject.setdefault('accent', '#2e6f66')
    subject['items'] = []
    mirrored.append((mod_old.get('id'), subject))
    return subject


def make_subject_route(mod_id, sub):
    """Give a new subject its own real path, the way every other one has."""
    mod_dir = os.path.join(ROOT, mod_id)
    route = os.path.join(mod_dir, sub['id'], 'index.html')
    if os.path.exists(route):
        return
    siblings = sorted(d for d in os.listdir(mod_dir)
                      if os.path.isdir(os.path.join(mod_dir, d))
                      and os.path.isfile(os.path.join(mod_dir, d, 'index.html'))) if os.path.isdir(mod_dir) else []
    if not siblings:
        return
    mod = next((m for m in json.loads(read(os.path.join(ROOT, 'files.json'))).get('modules', [])
                if m.get('id') == mod_id), {})
    mod_title = mod.get('title') or mod_id.title()
    template_sub = siblings[0]
    template = read(os.path.join(mod_dir, template_sub, 'index.html'))
    template_title = template_sub.replace('-', ' ').title()
    template = template.replace('%s · %s' % (template_title, mod_title),
                                '%s · %s' % (sub['title'], mod_title))
    template = template.replace('/%s/%s/' % (mod_id, template_sub), '/%s/%s/' % (mod_id, sub['id']))
    os.makedirs(os.path.dirname(route), exist_ok=True)
    write(route, template)
    print('  route: %s/%s/' % (mod_id, sub['id']))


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
                    if not any(sub.get('id') == sub_old.get('id') for sub in mod.get('subjects', [])):
                        # the old site opened a subject we do not have yet; mirror it
                        sub = mirror_subject(mod_old, sub_old)
                        if sub is not None:
                            mod.setdefault('subjects', []).append(sub)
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

    for mod_id, sub in mirrored:
        make_subject_route(mod_id, sub)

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


OLD_SITE_FINDINGS = '/tmp/old-site-findings.txt'
GATE_FINDINGS = '/tmp/gate-findings.txt'


def hold_back(path):
    """Take a file out of this run without taking it off the site.

    Deleting the working copy of a page that is already published would stage a
    deletion, and the next commit would drop the page from the site. Restoring
    the committed version leaves the page exactly as it was.
    """
    rel = os.path.relpath(path, ROOT)
    try:
        os.remove(path)
    except OSError:
        pass
    p = subprocess.run(['git', 'checkout', '--', rel], cwd=ROOT, capture_output=True, text=True)
    if p.returncode == 0:
        print('  kept the published version of %s' % rel)
        return True
    return False


def refuse_output(path, rel, refused):
    """Scan what was actually written, not only what was read.

    A sidecar can carry base64 that reassembles into a page, or metadata can
    carry a string that only lands in the page after the port, so the file the
    site would serve is checked again once it exists.
    """
    plain, inside = credential_parts(path)
    if not plain and not inside:
        return False
    hold_back(path)
    for name in plain:
        refused.append((rel, name + ' (after port)', 'plain'))
    for name in inside:
        refused.append((rel, name + ' (base64, after port)', 'base64'))
    print(' REFUSED %s (%s, after port)' % (rel, ', '.join(plain + inside)))
    return True


def report_findings(refused, held):
    """One read for the health check: the file, what was found, what happened.

    A credential in the clear stops the run, so someone looks at it. Anything
    that is only a coincidence inside an inline image holds that one file back
    and lets the rest of the run publish: during exam week a false positive must
    not cost every other new lecture.
    """
    rows = []
    for rel, what, kind in refused:
        rows.append((rel, what, 'stopped the run' if kind == 'plain' else 'held back'))
    for rel, what in held:
        rows.append((rel, what, 'held back'))
    if not rows:
        return
    print('=== GATE FINDINGS ===')
    for rel, what, action in rows:
        print('  %s\t%s\t%s' % (rel, what, action))
    try:
        with open(GATE_FINDINGS, 'w', encoding='utf-8') as f:
            for rel, what, action in rows:
                f.write('%s\t%s\t%s\n' % (rel, what, action))
    except OSError:
        pass
    # the workflow's issue step still reads this file
    try:
        with open('/tmp/credential-findings.txt', 'w', encoding='utf-8') as f:
            for rel, what, action in rows:
                f.write('%s	%s\n' % (rel, what))
    except OSError:
        pass
    summary = os.environ.get('GITHUB_STEP_SUMMARY')
    if summary:
        try:
            with open(summary, 'a', encoding='utf-8') as f:
                f.write('\n### Files the sync would not publish\n\n')
                f.write('| file | found | what happened |\n| --- | --- | --- |\n')
                for rel, what, action in rows:
                    f.write('| `%s` | %s | %s |\n' % (rel, what, action))
        except OSError:
            pass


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

        # The old site's own catalogue decides what a lecture is. Trusting only
        # the _Interactive.html naming silently skipped anything named otherwise.
        pages = set(f for f in os.listdir(tmp) if f.endswith('_Interactive.html'))
        for mod in old_meta.get('modules', []):
            for sub in mod.get('subjects', []):
                for it in sub.get('items', []):
                    fname = os.path.basename(it.get('file', ''))
                    if fname.endswith('.html') and os.path.isfile(os.path.join(tmp, fname)):
                        pages.add(fname)
        pages = sorted(pages)
        changed, new_pages = [], []

        # Nothing that carries a live credential is copied, whatever kind of file
        # it is: a page, a data file, a PDF. The scan runs over everything the run
        # would take from the old site, and only the file name and the pattern are
        # ever written down - never the value itself.
        refused = []
        held = []
        bad = set()

        def check(path, rel):
            plain, inside = credential_parts(path)
            if not plain and not inside:
                return False
            bad.add(rel)
            for name in plain:
                refused.append((rel, name, 'plain'))
            for name in inside:
                refused.append((rel, name + ' (base64)', 'base64'))
            print(' REFUSED %s (%s)' % (rel, ', '.join(plain + inside)))
            return True

        for name in pages:
            check(os.path.join(tmp, name), name)
        for name in pages:
            try:
                page_text = read(os.path.join(tmp, name))
            except UnicodeDecodeError:
                continue
            for ref in references(page_text):
                src = os.path.join(tmp, ref)
                if os.path.isfile(src) and ref not in OURS:
                    check(src, ref)

        if refused:
            print(' %d file(s) not copied; the value is never logged' % len(refused))

        for name in pages:
            if only and only != name:
                continue
            raw = read(os.path.join(tmp, name))
            if name in bad:
                continue
            if any(ref in bad for ref in references(raw)):
                refused.append((name, 'a file it loads was refused', 'held'))
                print(' HELD BACK %s (a file it loads was refused)' % name)
                continue
            digest = sha(raw)
            assets = {}
            split = unpack_split(raw, tmp, name)
            if split is not None:
                raw, assets = split
                if name == PRACTICAL:
                    raw = practical_finish(raw)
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
            if refuse_output(target, name, refused):
                continue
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
            if not os.path.isfile(os.path.join(LECTURES, name)):
                # refused for a credential, or held back with a file it loads
                continue
            for ref in references(read(os.path.join(LECTURES, name))):
                src = os.path.join(tmp, ref)
                if not os.path.isfile(src):
                    continue
                if ref in bad:
                    continue
                if not is_text(src):
                    # A binary the page links to (a PDF download, say) is carried
                    # over byte for byte: there is no text to rewrite, and a
                    # missing file would leave the page's own link dead.
                    data = read_bytes(src)
                    digest = hashlib.sha256(data).hexdigest()
                    dst = os.path.join(LECTURES, ref)
                    if not force and known.get(ref) == digest and os.path.exists(dst):
                        continue
                    os.makedirs(os.path.dirname(dst) or LECTURES, exist_ok=True)
                    with open(dst, 'wb') as f:
                        f.write(data)
                    if refuse_output(dst, ref, refused):
                        continue
                    known[ref] = digest
                    changed.append('lectures/' + ref)
                    continue
                raw = read(src)
                # a sidecar can carry the old site's name in a storage key too:
                # progress.js keeps saved clicks under 'medicosis:progress:...'
                raw = raw.replace('medicosis:', 'easymedicine:')
                raw = raw.replace('medicosis-version', 'easymedicine-version')
                # exam_result.js keeps its saved result and its auto-open flag
                # under the old project's name too
                raw = raw.replace('medfiles_result:', 'easymedicine_result:')
                raw = raw.replace('medfiles_auto:', 'easymedicine_auto:')
                raw = raw.replace('med-files', 'easy-medicine')
                digest = sha(raw)
                if not force and known.get(ref) == digest and os.path.exists(os.path.join(LECTURES, ref)):
                    continue
                raw, images = extract_images(raw, media_dir(name), ref)
                write(os.path.join(LECTURES, ref), raw)
                if refuse_output(os.path.join(LECTURES, ref), ref, refused):
                    continue
                for rel, contents in images.items():
                    media = os.path.join(LECTURES, rel)
                    if not os.path.exists(media):
                        os.makedirs(os.path.dirname(media), exist_ok=True)
                        with open(media, 'wb') as f:
                            f.write(contents)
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

    # A file that still carries the old site's name is held back on its own: the
    # published version stays live and everything else in the run goes out. A
    # sweep that fails without naming a file still stops the whole run.
    if not gate([os.path.join(SCRIPTS, 'sweep_old_site.py'), ROOT,
                 '--findings', OLD_SITE_FINDINGS], 'old-site sweep'):
        named = []
        try:
            with open(OLD_SITE_FINDINGS, encoding='utf-8') as f:
                named = [line.strip() for line in f if line.strip()]
        except OSError:
            named = []
        if not named:
            ok = False
        for rel in named:
            print(' HELD BACK %s (still carries the old site\'s name)' % rel)
            hold_back(os.path.join(ROOT, rel))
            held.append((rel, "still carries the old site's name"))
        # A page that loads a held-back file must not go out either: the content
        # gate refuses a script the repo does not have, and one missing sidecar
        # must not cost every other page in the run.
        if named:
            gone = set(os.path.basename(r) for r in named)
            for name in pages:
                target = os.path.join(LECTURES, name)
                if not os.path.isfile(target):
                    continue
                try:
                    refs = references(read(target))
                except Exception:
                    continue
                if any(r in gone for r in refs):
                    print(' HELD BACK %s (loads a file that was held back)' % name)
                    hold_back(target)
                    held.append((name, 'loads a file that was held back'))

    if not ok:
        print('SWEEPS FAILED - not pushing')
        report_findings(refused, held)
        return 1

    unplaced = [a for a in added if a[1] is None]
    if unplaced:
        print('NEW FILE NEEDS A HOME IN files.json: %s' % ', '.join(a[0] for a in unplaced))

    report_findings(refused, held)
    if any(kind == 'plain' for _, _, kind in refused):
        print('A credential in the clear was found - not pushing')
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())

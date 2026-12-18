#!/usr/bin/env python3
"""Notice a lecture that exists on the old site and never arrives here.

The sync only imports what its own scan sees, so a naming or shape surprise can
leave a file permanently out of the build while every run stays green. This
compares the old site's own catalogue (files.json) with ours and, once an item
has been missing for more than a day, opens an issue so it cannot be forgotten.

  python3 .github/scripts/check_coverage.py

The first sighting is only recorded; the issue opens once the item has been
missing past the grace period. When an item turns up, its issue is closed.
"""
import datetime
import json
import os
import shutil
import subprocess
import sys
import tempfile

SOURCE = os.environ.get('SOURCE_REPO', 'https://github.com/y239884-sudo/med-files.git')
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STATE_PATH = os.path.join(ROOT, '.github', 'coverage-state.json')
GRACE = datetime.timedelta(hours=24)
LABEL = 'Missing from the new site'


def read_json(path, default):
    try:
        with open(path, encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return default


def upstream_catalogue(tmp):
    """The old site's own list of lectures: basename, title, where it belongs."""
    out = []
    meta = read_json(os.path.join(tmp, 'files.json'), {})
    for mod in meta.get('modules', []):
        for sub in mod.get('subjects', []):
            for it in sub.get('items', []):
                fname = os.path.basename(it.get('file', ''))
                if fname.endswith('.html'):
                    out.append({
                        'file': fname,
                        'title': it.get('title', fname),
                        'where': '%s / %s' % (mod.get('title', ''), sub.get('title', '')),
                        'desc': it.get('desc', ''),
                    })
    return meta, out


def ours():
    listed = set()
    for mod in read_json(os.path.join(ROOT, 'files.json'), {}).get('modules', []):
        for sub in mod.get('subjects', []):
            for it in sub.get('items', []):
                listed.add(os.path.basename(it.get('file', '')))
    return listed


def gh(args):
    p = subprocess.run(['gh'] + args, capture_output=True, text=True)
    if p.returncode != 0:
        print('  gh %s failed: %s' % (args[0], (p.stderr or '').strip()[:200]))
        return None
    return p.stdout


def open_issues():
    out = gh(['issue', 'list', '--state', 'open', '--limit', '200', '--json', 'number,title'])
    if not out:
        return {}
    try:
        return {d['title']: d['number'] for d in json.loads(out)}
    except Exception:
        return {}


def issue_body(item, first):
    return ('The old site lists this lecture and the new site does not have it.\n\n'
            '- File: `%s`\n- Title: %s\n- Belongs under: %s\n- First seen missing: %s\n'
            '- Expected here: `lectures/%s`\n\n%s\n\n'
            'The sync did not import it: either its name or its shape is one the importer '
            'does not recognise, or it is not where the importer looks.\n'
            % (item['file'], item['title'], item['where'],
               first.replace('T', ' ').replace('+00:00', ' UTC'), item['file'],
               item.get('desc', '')))


def main():
    tmp = tempfile.mkdtemp(prefix='coverage-')
    try:
        p = subprocess.run(['git', 'clone', '--depth', '1', '--quiet', SOURCE, tmp],
                           capture_output=True, text=True)
        if p.returncode != 0:
            print('could not clone the old site: %s' % (p.stderr or '').strip()[:300])
            return 1
        meta, items = upstream_catalogue(tmp)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    if not meta.get('modules'):
        print('the old site returned no catalogue; nothing to compare')
        return 1

    have = ours()
    now = datetime.datetime.now(datetime.timezone.utc)
    state = read_json(STATE_PATH, {'missing': {}})
    missing = state.setdefault('missing', {})

    seen = {}
    for it in items:
        if it['file'] in have and os.path.isfile(os.path.join(ROOT, 'lectures', it['file'])):
            continue
        seen[it['file']] = it

    recorded, aged = [], []
    for fname, it in seen.items():
        entry = missing.get(fname)
        if not entry:
            entry = dict(it)
            entry['first_seen'] = now.isoformat(timespec='seconds')
            missing[fname] = entry
            recorded.append(fname)
        first = datetime.datetime.fromisoformat(entry['first_seen'])
        if now - first >= GRACE:
            aged.append((it, entry['first_seen']))

    recovered = [f for f in list(missing) if f not in seen]
    for fname in recovered:
        missing.pop(fname)

    issues = open_issues() if (aged or recovered) else {}
    for it, first in aged:
        title = '%s: %s' % (LABEL, it['file'])
        if title in issues:
            print('  still missing, issue #%s open: %s' % (issues[title], it['file']))
            continue
        out = gh(['issue', 'create', '--title', title, '--body', issue_body(it, first)])
        print('  opened an issue for %s' % it['file'] if out
              else '  could not open an issue for %s' % it['file'])
    for fname in recovered:
        title = '%s: %s' % (LABEL, fname)
        if title in issues:
            gh(['issue', 'close', issues[title], '--comment', 'It is on the site now.'])
            print('  closed the issue for %s' % fname)

    state['checked_at'] = now.isoformat(timespec='seconds')
    with open(STATE_PATH, 'w', encoding='utf-8') as f:
        json.dump(state, f, ensure_ascii=False, indent=1, sort_keys=True)
        f.write('\n')

    print('upstream lectures: %d, ours: %d, missing: %d (%d new, %d past the grace period)'
          % (len(items), len(have), len(seen), len(recorded), len(aged)))
    for fname in sorted(seen):
        print('  MISSING  %s' % fname)
    return 0


if __name__ == '__main__':
    sys.exit(main())

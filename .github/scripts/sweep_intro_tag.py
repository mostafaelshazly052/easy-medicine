#!/usr/bin/env python3
"""Easy Medicine sweep: the opening beat must be on every page.

Every page needs the intro script tag. The 19 lecture files are ported in by the
mirror watcher, and a wholesale port can drop the tag, so this checks each one and
puts it back where it went missing.

  python3 em-sweep-intro-tag.py [build-dir]

Prints one line per page that needed work, a summary, and exits 1 if any page
could not be repaired.
"""
import glob
import os
import re
import sys

BUILD = sys.argv[1] if len(sys.argv) > 1 else '/tmp/build/em'


def version(build):
    p = os.path.join(build, 'version.json')
    try:
        with open(p, encoding='utf-8') as f:
            return re.search(r'"v"\s*:\s*"([^"]+)"', f.read()).group(1)
    except Exception:
        return ''


def anchor(text):
    """The script tag this page loads its own chrome with, and its relative prefix."""
    for name in ('app.js', 'askai.js'):
        m = re.search(r'<script src="((?:\.\./|\./)?)' + re.escape(name) + r'\?v=', text)
        if m:
            return m, name
    return None, None


def main():
    ver = version(BUILD)
    if not ver:
        print('FAIL: no version.json in %s' % BUILD)
        return 1

    pages = sorted(glob.glob(os.path.join(BUILD, '**', '*.html'), recursive=True))
    if not pages:
        print('FAIL: no html under %s' % BUILD)
        return 1

    ok = added = failed = 0
    for path in pages:
        rel = os.path.relpath(path, BUILD)
        with open(path, encoding='utf-8') as f:
            text = f.read()

        tag_re = re.compile(r'<script src="((?:\.\./|\./)*)intro\.js\?v=([^"]*)"')
        m = tag_re.search(text)

        if m:
            if m.group(2) == ver:
                ok += 1
                continue
            text = text[:m.start()] + '<script src="%sintro.js?v=%s"></script>' % (m.group(1), ver) + text[m.end():]
            with open(path, 'w', encoding='utf-8') as f:
                f.write(text)
            print('VERSION %s: intro tag bumped to %s' % (rel, ver))
            added += 1
            continue

        anchor_m, which = anchor(text)
        if not anchor_m:
            print('FAIL %s: no app.js or askai.js script tag to anchor the intro tag to' % rel)
            failed += 1
            continue

        tag = '<script src="%sintro.js?v=%s"></script>' % (anchor_m.group(1), ver)
        text = text[:anchor_m.start()] + tag + text[anchor_m.start():]
        with open(path, 'w', encoding='utf-8') as f:
            f.write(text)
        print('RE-ADDED %s: intro tag restored before %s' % (rel, which))
        added += 1

    lectures = len(glob.glob(os.path.join(BUILD, 'lectures', '*.html')))
    print('----')
    print('%d pages checked, %d already carried the tag, %d repaired, %d failed'
          % (len(pages), ok, added, failed))
    print('lecture files: %d, all carrying the tag: %s'
          % (lectures, all(tag_re.search(open(p, encoding='utf-8').read()) for p in glob.glob(os.path.join(BUILD, 'lectures', '*.html')))))
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())

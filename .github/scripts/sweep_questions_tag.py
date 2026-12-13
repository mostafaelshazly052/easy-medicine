#!/usr/bin/env python3
"""Easy Medicine sweep: the question runner must be on every lecture page.

Every lecture page loads questions.js, which fetches questions/<page>.json, puts
the Practise pill on the page and opens that bank one question at a time. The
tag is ours; the old site never carried it, so a wholesale re-port drops it and
the Practise link from /questions/ lands on a lecture with no runner. This puts
it back, with the current version, on every lecture page, every run.

  python3 sweep_questions_tag.py [build-dir]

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


def prefix(text):
    """The ../ the page already uses for its own chrome scripts."""
    for name in ('intro.js', 'askai.js', 'app.js'):
        m = re.search(r'<script src="((?:\.\./|\./)?)' + re.escape(name) + r'\?v=', text)
        if m:
            return m.group(1)
    return '../'


def main():
    ver = version(BUILD)
    if not ver:
        print('FAIL: no version.json in %s' % BUILD)
        return 1

    pages = sorted(glob.glob(os.path.join(BUILD, 'lectures', '*.html')))
    if not pages:
        print('FAIL: no lecture pages under %s' % BUILD)
        return 1

    tag_re = re.compile(r'<script src="((?:\.\./|\./)*)questions\.js\?v=([^"]*)"')
    ok = added = failed = 0

    for path in pages:
        rel = os.path.relpath(path, BUILD)
        with open(path, encoding='utf-8') as f:
            text = f.read()

        m = tag_re.search(text)
        if m:
            if m.group(2) == ver:
                ok += 1
                continue
            text = (text[:m.start()]
                    + '<script src="%squestions.js?v=%s"' % (m.group(1), ver)
                    + text[m.end():])
            with open(path, 'w', encoding='utf-8') as f:
                f.write(text)
            print('VERSION %s: questions tag bumped to %s' % (rel, ver))
            added += 1
            continue

        if '</body>' not in text:
            print('FAIL %s: no </body> to put the questions tag in front of' % rel)
            failed += 1
            continue

        tag = '<script src="%squestions.js?v=%s" defer></script>\n' % (prefix(text), ver)
        text = text.replace('</body>', tag + '</body>', 1)
        with open(path, 'w', encoding='utf-8') as f:
            f.write(text)
        print('RE-ADDED %s: questions tag restored' % rel)
        added += 1

    print('----')
    print('%d lecture pages checked, %d already carried the tag, %d repaired, %d failed'
          % (len(pages), ok, added, failed))
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())

#!/usr/bin/env python3
"""Old-site sweep for Easy Medicine: fail if anything from the old site survived.

  python3 sweep_old_site.py [build-dir]

Hard failures: the old author, the old site name, the old repo or host, the old
shell scripts. These must never appear anywhere in the build.

The old site's marketing phrases are only reported, not failed, because a few of
them are legitimate lecture wording (the phrase "in one place" is content, and the
user has confirmed it stays).
"""
import glob
import os
import re
import sys

HARD = [
    r'y239884',
    r'medicosis',
    r'\byahya\b',
    r'justyahya',
    r'med-files',
    r'medfiles',
    r'chrome\.js',
    r'art-a\.js',
    r'art-b\.js',
    r'intro2\.js',
    r'y239884-sudo\.github\.io',
    r'lh3\.googleusercontent\.com',
]

SOFT = [
    'ready to revise', 'practise and revise', 'study library',
    'recently added', 'newest first', 'continue where you left off',
    'in one place', 'open module', 'interactive medical study',
    'every lecture',
]

SKIP_EXT = ('.png', '.jpg', '.jpeg', '.ico', '.woff2', '.woff', '.svg')


def main():
    args = list(sys.argv[1:])
    findings = ''
    if '--findings' in args:
        i = args.index('--findings')
        findings = args[i + 1] if i + 1 < len(args) else ''
        del args[i:i + 2]
    root = args[0] if args else '.'
    files = [p for p in glob.glob(os.path.join(root, '**', '*'), recursive=True)
             if os.path.isfile(p) and '.git' not in p and not p.endswith(SKIP_EXT)]

    hard_hits, soft_hits = [], []
    for p in files:
        try:
            s = open(p, encoding='utf-8', errors='ignore').read()
        except Exception:
            continue
        low = s.lower()
        for pat in HARD:
            for m in re.finditer(pat, low):
                hard_hits.append((os.path.relpath(p, root), s.count('\n', 0, m.start()) + 1, m.group(0)))
        for term in SOFT:
            if term in low:
                soft_hits.append((os.path.relpath(p, root), term))

    print('=== OLD-SITE FAILURES ===')
    if hard_hits:
        for f, line, text in hard_hits[:40]:
            print('  %s:%d  %s' % (f, line, text))
        print('  %d hit(s)' % len(hard_hits))
    else:
        print('  none')

    print('\n=== OLD-SITE PHRASES (reported only) ===')
    if soft_hits:
        for f, term in soft_hits[:20]:
            print('  %s  %s' % (f, term))
    else:
        print('  none')

    if findings:
        # The names, never the content: the caller holds these files back on
        # their own and lets the rest of the run publish.
        try:
            with open(findings, 'w', encoding='utf-8') as f:
                for rel in sorted(set(f for f, _, _ in hard_hits)):
                    f.write(rel + '\n')
        except OSError:
            pass

    return 1 if hard_hits else 0


if __name__ == '__main__':
    sys.exit(main())

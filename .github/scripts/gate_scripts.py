#!/usr/bin/env python3
"""Scan the executable code the sync is about to publish.

The lecture pages carry their own scripts, and that is the content: a new
lecture must ship with its quiz. What must never ship unseen is *changed*
executable code, so this compares every script unit against the version already
published and scans only the new or changed ones.

A unit is one inline <script> block (keyed by page and position) or one local
.js file a page loads (keyed by path).

Refused, for a new or changed unit:
  - a network call or URL literal pointing at another domain
  - eval or new Function
  - document.cookie access
  - storage of something that looks like a credential
  - a redirect
  - atob of a large blob
  - heavy obfuscation (dense hex/unicode escapes, or one enormous minified line)

Clean changed units are published, and the run summary names them.

  python3 gate_scripts.py [build-dir] [--base=REF]

Exit 1 when anything is refused.
"""
import glob
import hashlib
import os
import re
import subprocess
import sys

OUR_HOST = 'mostafaelshazly052.github.io'
SCRIPT_SRC = re.compile(r'<script\b([^>]*)>', re.I)
SRC_ATTR = re.compile(r'\bsrc\s*=\s*["\']([^"\']+)["\']', re.I)
INLINE_BODY = re.compile(r'<script\b(?![^>]*\bsrc\s*=)[^>]*>(.*?)</script>', re.I | re.S)

RULES = [
    ('network call to another domain', re.compile(
        r'https?://(?!' + re.escape(OUR_HOST) + r')(?!(www\.w3\.org|schemas\.android\.com|'
        r'www\.schema\.org|purl\.org|xmlns\.com)/)', re.I)),
    ('network call to another domain', re.compile(r'\b(new\s+WebSocket|sendBeacon|importScripts|EventSource)\s*\(', re.I)),
    ('eval or new Function', re.compile(r'\beval\s*\(|new\s+Function\s*\(', re.I)),
    ('document.cookie access', re.compile(r'document\s*\.\s*cookie', re.I)),
    ('storage of a credential-looking value', re.compile(
        r'(localStorage|sessionStorage)\s*(\.\s*setItem\s*\(|\[)[^\n]{0,120}'
        r'(token|apikey|api_key|password|passwd|secret|auth|credential|bearer)', re.I)),
    ('redirect', re.compile(
        r'location\s*(\.\s*href)?\s*=\s*["\']|location\s*\.\s*(replace|assign)\s*\(|window\s*\.\s*open\s*\(', re.I)),
    ('atob of a large blob', re.compile(r'atob\s*\(\s*["\'][A-Za-z0-9+/=]{200,}', re.I)),
]


def sh(args, cwd):
    p = subprocess.run(args, cwd=cwd, capture_output=True, text=True)
    return p.stdout if p.returncode == 0 else None


def published(path, base, root):
    return sh(['git', 'show', '%s:%s' % (base, path)], root)


def digest(text):
    return hashlib.sha256(text.encode('utf-8', 'replace')).hexdigest()


def obfuscated(text):
    """Packed code, not normal content.

    The lecture scripts are generated as one enormous line and Arabic text is
    full of \\uXXXX escapes, so neither density nor unicode escapes is a signal
    here. What is: hundreds of hex byte escapes, or one very long base64-looking
    blob, which is what a packed payload looks like.
    """
    if not text:
        return False
    if len(re.findall(r'\\x[0-9a-fA-F]{2}', text)) > 200:
        return True
    if re.search(r'[A-Za-z0-9+/]{2000,}={0,2}', text):
        return True
    return False


def scan(text):
    hits = []
    for label, rx in RULES:
        m = rx.search(text)
        if m:
            hits.append('%s: %s' % (label, m.group(0)[:60].replace('\n', ' ')))
    if obfuscated(text):
        hits.append('heavy obfuscation')
    return hits


def units(root):
    out = []
    for path in sorted(glob.glob(os.path.join(root, '**', '*.html'), recursive=True)):
        rel = os.path.relpath(path, root)
        text = open(path, encoding='utf-8', errors='ignore').read()
        for i, m in enumerate(INLINE_BODY.finditer(text)):
            out.append(('%s#inline%d' % (rel, i), 'inline', m.group(1), rel))
        for m in SCRIPT_SRC.finditer(text):
            a = SRC_ATTR.search(m.group(0))
            if not a:
                continue
            src = a.group(1).split('?')[0].split('#')[0]
            if re.match(r'^(https?:)?//', src) or src.startswith('data:'):
                continue
            target = os.path.normpath(os.path.join(root, os.path.dirname(rel), src))
            if os.path.isfile(target):
                relj = os.path.relpath(target, root)
                out.append((relj, 'file', open(target, encoding='utf-8', errors='ignore').read(), relj))
    return out


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    root = args[0] if args else '.'
    base = 'HEAD'
    for a in sys.argv[1:]:
        if a.startswith('--base='):
            base = a.split('=', 1)[1]

    refused, changed_clean, checked = [], [], 0
    seen = set()
    for key, kind, text, path in units(root):
        if key in seen:
            continue
        seen.add(key)
        checked += 1
        old = published(path, base, root)
        if kind == 'inline':
            old_text = None
            if old:
                blocks = [m.group(1) for m in INLINE_BODY.finditer(old)]
                idx = int(key.rsplit('inline', 1)[1])
                if idx < len(blocks):
                    old_text = blocks[idx]
            new_or_changed = old_text is None or digest(old_text) != digest(text)
        else:
            new_or_changed = old is None or digest(old) != digest(text)

        if not new_or_changed:
            continue
        hits = scan(text)
        if hits:
            for h in hits:
                refused.append((key, h))
        else:
            changed_clean.append(key)

    print('=== EXECUTABLE CODE (new or changed since %s) ===' % base)
    if refused:
        for key, why in refused[:60]:
            print('  REFUSED  %s  %s' % (key, why))
        print('  %d refused item(s); nothing will be published' % len(refused))
    else:
        print('  nothing refused')
    print('\n=== NEW OR CHANGED CODE THAT PASSED ===')
    if changed_clean:
        for key in changed_clean[:40]:
            print('  ', key)
        print('  %d unit(s) of new executable code, all clean' % len(changed_clean))
    else:
        print('  none')
    print('\n  %d script unit(s) checked' % checked)

    # put the answer where a human looks after an unattended run
    summary = os.environ.get('GITHUB_STEP_SUMMARY')
    if summary:
        try:
            with open(summary, 'a', encoding='utf-8') as f:
                f.write('### New or changed executable code\n\n')
                if refused:
                    f.write('Refused, nothing published:\n\n')
                    for key, why in refused[:40]:
                        f.write('- `%s` %s\n' % (key, why))
                else:
                    f.write('Nothing refused.\n')
                if changed_clean:
                    f.write('\nPublished with new code (all clean):\n\n')
                    for key in changed_clean[:40]:
                        f.write('- `%s`\n' % key)
                f.write('\n')
        except Exception:
            pass

    return 1 if refused else 0


if __name__ == '__main__':
    sys.exit(main())

#!/usr/bin/env python3
"""Credential gate for Easy Medicine.

The sync copies files that were written somewhere else: lecture pages, their
data files, PDFs, JSON. Any one of them could carry a live credential by
accident. Every file about to be copied is scanned for the shapes a key takes,
and a file that matches is not copied at all.

  python3 gate_credentials.py <file>...

Prints one line per finding, "file<TAB>pattern", and never the value itself.
Exit 1 when anything is found.
"""
import os
import re
import sys

PATTERNS = [
    ('google api key', re.compile(rb'AIza[0-9A-Za-z_\-]{35}')),
    ('firebase config', re.compile(
        rb'(?:apiKey|authDomain|projectId|storageBucket|messagingSenderId|appId)'
        rb'["\']?\s*[:=]\s*["\'][^"\']{8,}["\']', re.I)),
    ('bearer token', re.compile(rb'[Bb]earer\s+[A-Za-z0-9._\-]{16,}')),
    ('jwt', re.compile(rb'eyJ[A-Za-z0-9_\-]{8,}\.[A-Za-z0-9_\-]{8,}\.[A-Za-z0-9_\-]{8,}')),
    ('aws access key', re.compile(rb'AKIA[0-9A-Z]{16}')),
    ('private key block', re.compile(rb'-----BEGIN[ A-Z]*PRIVATE KEY-----')),
    ('secret assignment', re.compile(
        rb'(?:api[_-]?key|apikey|secret|token|password|passwd|client[_-]?secret|'
        rb'access[_-]?key)["\']?\s*[:=]\s*["\'][A-Za-z0-9_\-\.\+/]{20,}["\']', re.I)),
]

# a file bigger than this is a binary we still want to check, but only its head
MAX_BYTES = 8 * 1024 * 1024


# Pages carry their images inline as base64. A long run of base64 can contain a
# chance sequence that looks like a key, so those runs are blanked before the
# patterns run: a real key sits in code or config, never inside one 80-character
# blob with no quotes or spaces in it.
BASE64_RUN = re.compile(rb'[A-Za-z0-9+/=]{80,}')


def scan_bytes(data):
    data = BASE64_RUN.sub(b' ', data)
    return [name for name, rx in PATTERNS if rx.search(data)]


def scan_file(path):
    """Pattern names found in the file. The value is never returned."""
    try:
        with open(path, 'rb') as f:
            data = f.read(MAX_BYTES)
    except OSError:
        return []
    return scan_bytes(data)


def main():
    found = []
    for path in sys.argv[1:]:
        hits = scan_file(path)
        for name in hits:
            found.append((path, name))
    for path, name in found:
        print('%s\t%s' % (path, name))
    if found:
        print('%d finding(s)' % len(found))
    return 1 if found else 0


if __name__ == '__main__':
    sys.exit(main())

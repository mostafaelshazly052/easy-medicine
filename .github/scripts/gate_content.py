#!/usr/bin/env python3
"""Active-content gate for Easy Medicine.

The sync publishes HTML that was written somewhere else, so branding checks are
not enough: this refuses to publish a lecture page that carries code we did not
put there. It runs inside sync.py before the commit, so a failure means nothing
is pushed and the workflow opens an issue instead.

  python3 gate_content.py [build-dir]

Blocks, always:
  - a <script src="..."> that points at another domain
  - a <script src="..."> that points at a file this repo does not have (a script
    we do not control, which would silently break the page's own quiz)
  - an <iframe>, <object> or <embed>
  - a load from an external domain in src / href / srcset / poster / action

Same-origin scripts are fine and expected: our shell files plus each lecture's
own data files, which are the content itself.
Blocks, unless the already-published version of that same file has it:
  - an inline on<event>= handler (the four pages that ship with one are
    grandfathered; anything new is refused)

One narrow, approved exception: ALLOWED_HANDLERS below names a single page and
the exact handler source it may carry. Each entry pins the literal code, so if
that page's handler changes at all it is refused again like any other.

Reported, never blocked: inline <script> blocks. Those are the page's own quiz
and mind-map data, which is the content itself.

Exit 1 with a readable list when anything is refused.
"""
import glob
import os
import re
import subprocess
import sys

OUR_SCRIPTS = {'intro.js', 'askai.js', 'questions.js', 'app.js'}

# Narrow, page-scoped allowance (approved). One page ships two inline handlers of
# its own. Both are page-local UI: a print button that opens the browser's print
# dialog, and a global arrow-key handler that switches sections. Each entry pins
# the exact source text and is allowed only once, so a change to the code, or a
# second copy of it, is refused like everything else.
ALLOWED_HANDLERS = {
    'lectures/CVS_Physiology_Interactive.html': (
        ('click', 'print()', '<button onclick="print()">'),
        ('keydown', 'e=', 'onkeydown=e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;'
                          "if(e.key=='ArrowRight')go(cur+1);if(e.key=='ArrowLeft')go(cur-1)};"),
    ),
    # Its "Start learning" button scrolls to the first chapter. Page-local UI only:
    # no network, no eval, no storage.
    'lectures/CVS_Heart_and_Circulation_Interactive.html': (
        ('click', "var o=document.getElementById('ch1');if(o&&o.scrollIntoView)o.scrollIntoView();",
         'onclick="var o=document.getElementById(\'ch1\');if(o&&o.scrollIntoView)o.scrollIntoView();"'),
    ),
    # Same button, same code, on the Pathology page.
    'lectures/CVS_Pathology_Interactive.html': (
        ('click', "var o=document.getElementById('ch1');if(o&&o.scrollIntoView)o.scrollIntoView();",
         'onclick="var o=document.getElementById(\'ch1\');if(o&&o.scrollIntoView)o.scrollIntoView();"'),
    ),
}
SKIP_EXT = ('.png', '.jpg', '.jpeg', '.ico', '.woff2', '.woff', '.svg', '.gif', '.webp')

SCRIPT_SRC = re.compile(r'<script\b[^>]*\bsrc\s*=\s*["\']([^"\']+)["\']', re.I)
INLINE_HANDLER = re.compile(r'\son([a-z]+)\s*=\s*("([^"]*)"|\'([^\']*)\'|([^\s>]+))', re.I)
IFRAME = re.compile(r'<(iframe|object|embed)\b', re.I)
URL_ATTR = re.compile(r'\b(src|href|srcset|poster|action|data-src)\s*=\s*["\']([^"\']+)["\']', re.I)
INLINE_SCRIPT = re.compile(r'<script\b(?![^>]*\bsrc\s*=)[^>]*>', re.I)


def baseline(relpath, root):
    """The published version of this file, or '' when it is new."""
    try:
        p = subprocess.run(['git', 'show', 'HEAD:' + relpath], cwd=root,
                           capture_output=True, text=True)
        return p.stdout if p.returncode == 0 else ''
    except Exception:
        return ''


def handlers(text):
    out = {}
    for m in INLINE_HANDLER.finditer(text):
        body = (m.group(3) or m.group(4) or m.group(5) or '').strip()
        out[(m.group(1).lower(), body)] = out.get((m.group(1).lower(), body), 0) + 1
    return out


def external(url):
    u = url.strip().lower()
    if u.startswith('http://') or u.startswith('https://'):
        host = re.sub(r'^https?://', '', u).split('/')[0]
        return None if 'mostafaelshazly052.github.io' in host else host
    if u.startswith('//'):
        return u[2:].split('/')[0]
    return None


def allowed(rel, key, count, text):
    if count != 1:
        return False
    for name, body, exact in ALLOWED_HANDLERS.get(rel, ()):
        if key == (name, body) and text.count(exact) == 1:
            return True
    return False


def check(root):
    blocked, inline_counts = [], []
    for path in sorted(glob.glob(os.path.join(root, '**', '*'), recursive=True)):
        if not os.path.isfile(path) or '.git' in path or path.endswith(SKIP_EXT):
            continue
        if not path.lower().endswith(('.html', '.htm')):
            continue
        rel = os.path.relpath(path, root)
        text = open(path, encoding='utf-8', errors='ignore').read()
        base = baseline(rel, root)

        here = os.path.dirname(rel)
        for m in SCRIPT_SRC.finditer(text):
            src = m.group(1).strip()
            host = external(src)
            if host:
                blocked.append((rel, 'external script: ' + src))
                continue
            if src.startswith('data:'):
                continue
            target = os.path.normpath(os.path.join(root, here, src.split('?')[0].split('#')[0]))
            if not os.path.isfile(target):
                blocked.append((rel, 'script we do not have: ' + src))

        for m in IFRAME.finditer(text):
            blocked.append((rel, 'embedded frame: <' + m.group(1).lower() + '>'))

        for m in URL_ATTR.finditer(text):
            host = external(m.group(2))
            if host:
                blocked.append((rel, 'load from an external domain: %s=%s' % (m.group(1), m.group(2))))

        new_h, old_h = handlers(text), handlers(base)
        for key, count in new_h.items():
            if count > old_h.get(key, 0):
                if allowed(rel, key, count, text):
                    continue
                blocked.append((rel, 'new inline handler: on%s="%s"' % (key[0], key[1][:60])))

        inline_counts.append((rel, len(INLINE_SCRIPT.findall(text))))

    return blocked, inline_counts


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    blocked, inline_counts = check(root)

    print('=== ACTIVE CONTENT ===')
    if blocked:
        for rel, why in blocked[:60]:
            print('  REFUSED  %s  %s' % (rel, why))
        if len(blocked) > 60:
            print('  ... %d more' % (len(blocked) - 60))
        print('  %d refused item(s); nothing will be published' % len(blocked))
    else:
        print('  nothing refused')

    with_inline = [(r, n) for r, n in inline_counts if n]
    print('\n=== INLINE PAGE SCRIPTS (the lecture content itself, reported only) ===')
    print('  %d of %d pages carry inline scripts' % (len(with_inline), len(inline_counts)))

    return 1 if blocked else 0


if __name__ == '__main__':
    sys.exit(main())

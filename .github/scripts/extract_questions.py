#!/usr/bin/env python3
"""Pull the question bank out of every lecture page.

Each lecture page builds its questions in the browser, in one of several templates,
so this renders the page with headless Chrome and reads the finished DOM as a tree.
A question is any element whose class list contains "q" and that holds at least
three option buttons. The answer key comes from a button carrying data-ok="1", or
the block's data-a, or the "Correct answer: X" line inside the explanation.

  python3 extract_questions.py <build-dir>

Writes questions/<page>.json per lecture and questions.json as the index.
"""
import glob
import html
import json
import os
import re
import subprocess
import sys
import tempfile
from html.parser import HTMLParser

VOID = {'br', 'img', 'meta', 'link', 'input', 'hr', 'source', 'path', 'circle', 'rect', 'use'}
ANSWER = re.compile(r'(?:Correct answer|Correct|Answer|الإجابة الصحيحة)\s*:?\s*([A-E])\b')
LEAD_LETTER = re.compile(r'^\s*(?:<b>\s*[A-E]\s*</b>|[A-E][).])\s*')


class Node:
    __slots__ = ('tag', 'attrs', 'kids', 'parent', 'text')

    def __init__(self, tag, attrs, parent):
        self.tag, self.attrs, self.parent, self.kids, self.text = tag, attrs, parent, [], ''

    def classes(self):
        return (self.attrs.get('class') or '').split()

    def walk(self):
        for k in self.kids:
            yield k
            yield from k.walk()

    def all_text(self):
        out = [self.text]
        for k in self.kids:
            out.append(k.all_text())
        return ' '.join(out)

    def find_class(self, names):
        for k in self.walk():
            if set(k.classes()) & names:
                return k
        return None


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node('#root', {}, None)
        self.cur = self.root

    def handle_starttag(self, tag, attrs):
        n = Node(tag, dict(attrs), self.cur)
        self.cur.kids.append(n)
        if tag not in VOID:
            self.cur = n

    def handle_endtag(self, tag):
        n = self.cur
        while n is not None and n.tag != tag:
            n = n.parent
        if n is not None and n.parent is not None:
            self.cur = n.parent

    def handle_data(self, data):
        self.cur.text += data


def clean(s):
    return re.sub(r'\s+', ' ', html.unescape(s or '')).strip()


def render(path):
    d = tempfile.mkdtemp()
    try:
        p = subprocess.run(['google-chrome', '--headless', '--disable-gpu', '--dump-dom',
                            'file://' + os.path.abspath(path)],
                           capture_output=True, text=True, timeout=120,
                           env=dict(os.environ, HOME=d))
        return p.stdout
    finally:
        subprocess.run(['rm', '-rf', d])


def parse(dom):
    t = Tree()
    t.feed(dom)
    out = []
    for node in t.root.walk():
        if 'q' not in node.classes():
            continue
        buttons = [k for k in node.walk() if k.tag == 'button']
        if len(buttons) < 3:
            buttons = [k for k in node.walk() if k.tag == 'div' and 'op' in k.classes()]
        if len(buttons) < 3:
            continue
        opts, ans = [], None
        for b in buttons:
            raw = b.all_text()
            raw = re.sub(r'^<b>\s*[A-E]\s*</b>', '', raw)
            label = clean(raw)
            label = LEAD_LETTER.sub('', label).strip()
            if label:
                opts.append(label)
            if b.attrs.get('data-ok') == '1':
                ans = len(opts) - 1
        if len(opts) < 3:
            continue

        stem_node = node.find_class({'qt'}) or node.find_class({'qn'})
        stem = clean(stem_node.all_text()) if stem_node else ''
        if not stem:
            for k in node.walk():
                if k.tag in ('b', 'strong') and 'lb' not in k.classes():
                    stem = clean(k.all_text())
                    break
        if not stem:
            for k in node.walk():
                if k.tag == 'p':
                    stem = clean(k.all_text())
                    break
        if not stem:
            continue
        stem = re.sub(r'^\d+\s*[.)·]\s*', '', stem)
        stem = re.sub(r'^Q\d+\s*·\s*', '', stem)

        for attr in ('data-a', 'data-p'):
            if ans is None and node.attrs.get(attr, '').isdigit():
                ans = int(node.attrs[attr])

        full = clean(node.all_text())
        if ans is None:
            m = ANSWER.search(full)
            if m:
                ans = 'ABCDE'.index(m.group(1))

        expl = full
        for piece in [stem] + opts:
            expl = expl.replace(piece, ' ')
        expl = re.sub(r'\b(?:A|B|C|D|E)[).]\s*', ' ', expl)
        expl = ANSWER.sub(' ', expl)
        expl = re.sub(r'^\s*(?:Explanation|Correct answer|Correct)\s*:?\s*', '', expl, flags=re.I)
        expl = clean(expl)
        if ans is None or ans >= len(opts):
            continue
        out.append({'q': stem, 'o': opts, 'a': ans, 'e': expl[:700]})
    return out


def data_element(dom):
    """Some pages park their whole question JSON in a hidden element."""
    m = re.search(r'<[^>]+id="d"[^>]*>(\[.*?\])</', dom, re.S)
    if not m:
        return []
    try:
        payload = json.loads(html.unescape(m.group(1)))
    except Exception:
        return []
    out = []
    for sec in payload if isinstance(payload, list) else []:
        items = sec.get('q') if isinstance(sec, dict) else None
        if not isinstance(items, list):
            continue
        for it in items:
            if not isinstance(it, dict) or 'q' not in it or 'a' not in it:
                continue
            opts = it.get('o') or []
            try:
                a = int(it['a'])
            except Exception:
                continue
            if not isinstance(opts, list) or not 0 <= a < len(opts):
                continue
            out.append({'q': clean(str(it['q'])), 'o': [clean(str(x)) for x in opts],
                        'a': a, 'e': clean(str(it.get('e') or ''))[:700]})
    return out


def js_questions(path):
    """Questions declared in the page's own script, or in the data files it loads."""
    here = os.path.dirname(path)
    sources = [path]
    page = open(path, encoding='utf-8', errors='ignore').read()
    for m in re.finditer(r'<script[^>]+src="([^"]+\.js)[^"]*"', page):
        f = os.path.join(here, os.path.basename(m.group(1)))
        if os.path.exists(f) and 'askai' not in f:
            sources.append(f)
    best = []
    for f in sources:
        src = open(f, encoding='utf-8', errors='ignore').read()

        # data shipped as a JSON string inside the script
        for m in re.finditer(r'textContent\s*=\s*"((?:[^"\\]|\\.)*)"', src, re.S):
            try:
                payload = json.loads(json.loads('"' + m.group(1) + '"'))
            except Exception:
                continue
            out = []
            for sec in payload if isinstance(payload, list) else []:
                items = sec.get('q') if isinstance(sec, dict) else None
                if not isinstance(items, list):
                    continue
                for it in items:
                    if not isinstance(it, dict) or 'q' not in it or 'a' not in it:
                        continue
                    opts = it.get('o') or []
                    try:
                        a = int(it['a'])
                    except Exception:
                        continue
                    if not isinstance(opts, list) or not 0 <= a < len(opts):
                        continue
                    out.append({'q': clean(str(it['q'])), 'o': [clean(str(x)) for x in opts],
                                'a': a, 'e': clean(str(it.get('e') or ''))[:700]})
            if len(out) > len(best):
                best = out

        for m in re.finditer(r'\[\s*\{\s*["\']?q["\']?\s*:', src):
            start = m.start()
            depth, i = 0, start
            while i < len(src) and i - start < 900000:
                c = src[i]
                if c == '[':
                    depth += 1
                elif c == ']':
                    depth -= 1
                    if depth == 0:
                        break
                i += 1
            lit = src[start:i + 1]
            if len(lit) < 40:
                continue
            try:
                p = subprocess.run(['node', '-e',
                                    'const v=eval(process.argv[1]);'
                                    'process.stdout.write(JSON.stringify(Array.isArray(v)?v:[]))',
                                    lit], capture_output=True, text=True, timeout=60)
                arr = json.loads(p.stdout or '[]')
            except Exception:
                continue
            out = []
            for it in arr:
                if not isinstance(it, dict) or 'q' not in it or 'a' not in it:
                    continue
                opts = it.get('o') or it.get('options') or []
                if not isinstance(opts, list) or len(opts) < 3:
                    continue
                try:
                    a = int(it['a'])
                except Exception:
                    continue
                if not 0 <= a < len(opts):
                    continue
                out.append({'q': clean(str(it['q'])), 'o': [clean(str(x)) for x in opts],
                            'a': a, 'e': clean(str(it.get('e') or it.get('w') or ''))[:700]})
            if len(out) > len(best):
                best = out
    return best


def main():
    build = sys.argv[1] if len(sys.argv) > 1 else '.'
    outdir = os.path.join(build, 'questions')
    os.makedirs(outdir, exist_ok=True)
    index, total = [], 0
    for page in sorted(glob.glob(os.path.join(build, 'lectures', '*_Interactive.html'))):
        name = os.path.basename(page)
        dom = render(page)
        qs = data_element(dom)
        if not qs:
            qs = parse(dom)
        if not qs:
            qs = js_questions(page)
        if qs:
            with open(os.path.join(outdir, name.replace('.html', '.json')), 'w', encoding='utf-8') as f:
                json.dump(qs, f, ensure_ascii=False, separators=(',', ':'))
            total += len(qs)
        index.append({'page': name, 'count': len(qs)})
        print('%-52s %4d' % (name, len(qs)))
    with open(os.path.join(build, 'questions.json'), 'w', encoding='utf-8') as f:
        json.dump({'pages': index}, f, ensure_ascii=False, separators=(',', ':'))
    print('total %d across %d files' % (total, sum(1 for i in index if i['count'])))


if __name__ == '__main__':
    main()

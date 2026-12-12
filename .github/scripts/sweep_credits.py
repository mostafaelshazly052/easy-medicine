#!/usr/bin/env python3
"""Credits and contact routes sweep for Easy Medicine.

Removes attribution to anyone who is not Mostafa Elshazly, and any contact route
that is not his, from the built site. Then verifies nothing slipped through and
exits non-zero if it did.

  python3 sweep_credits.py [build-dir]

Only credits are touched. A name is treated as a credit when it carries a personal
title (Dr., Prof.) or follows a credit phrase (prepared by, source:, based on the
lectures of, ...). Medical eponyms, disease and drug names, and author names
inside a citation of a medical source carry neither, so they are left alone.
"""
import glob
import os
import re
import sys

HIS = r"mostafa\s+elshazly|mostafa\s+elsayed|مصطفى\s+الشاذلي"

TITLE = r"(?:Dr|Prof|Professor|Mr|Mrs|Ms|Eng|Assist\.?\s*Prof|Associate\s+Prof)\.?"
NAME = r"[A-Z][\w'’.-]+(?:\s+[A-Z][\w'’.-]+){1,3}"

STRONG = (r"(?:[Pp]repared\s+by|[Mm]ade\s+by|[Cc]reated\s+by|[Cc]ompiled\s+by|"
          r"[Ee]dited\s+by|[Ww]ritten\s+by|[Aa]uthored\s+by|[Tt]hanks\s+to|"
          r"[Ss]ource:|[Bb]ased\s+on\s+the\s+lectures\s+of|[Ll]ecture\s+by)")

CONTACT_URL = re.compile(
    r"(?:https?://)?(?:t\.me|telegram\.me|wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com|"
    r"facebook\.com|fb\.com|instagram\.com|youtube\.com|youtu\.be|tiktok\.com)/[^\s\"'<>)]*", re.I)
EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
TEL = re.compile(r"tel:[+0-9 ()-]{6,}", re.I)
TELEGRAM = re.compile(r"\btelegram\b", re.I)
OLD_AUTHOR = re.compile(r"yahya\s+ali|justyahya|\byahya\b", re.I)


def his(text):
    return re.search(HIS, text, re.I) is not None


def has_credit_marker(text):
    return re.search(STRONG, text) is not None or re.search(TITLE, text) is not None


def rule_credit_elements(s, log):
    """An element whose whole content is a credit line."""
    pat = re.compile(
        r"<(?P<tag>p|div|span|small|li|em|i|b|strong)(?P<attrs>[^>]*)>"
        r"(?P<txt>\s*(?:(?:" + STRONG + r"|[Bb]y)\s+)?(?:" + TITLE + r"\s+)?" + NAME +
        r"(?:\s*[·,]\s*[^<>]{0,160})?\s*)</(?P=tag)>")

    def sub(m):
        txt = m.group("txt")
        if his(txt) or not has_credit_marker(txt):
            return m.group(0)
        if not re.match(r"\s*(?:" + STRONG + r"|[Bb]y|" + TITLE + r")", txt):
            return m.group(0)
        log.append(("credit line removed", txt.strip()[:150]))
        return ""

    return pat.sub(sub, s)


def rule_credit_chips(s, log):
    """<span class="chip">Dr. X</span>"""
    pat = re.compile(r'<span[^>]*class="(?:chip|badge|mk|by)"[^>]*>\s*(?P<txt>[^<]{0,120})</span>')

    def sub(m):
        txt = m.group("txt")
        if his(txt) or not re.search(TITLE, txt):
            return m.group(0)
        if not re.search(TITLE + r"\s+" + NAME, txt):
            return m.group(0)
        log.append(("credit chip removed", txt.strip()[:120]))
        return ""

    return pat.sub(sub, s)


def rule_trailing_credit(s, log):
    """… · Source: Dr. X, University"""
    pat = re.compile(r"\s*[·|]\s*(?:(?:" + STRONG + r"|[Ll]ecture\s+by)\s+){0,2}(?:" + TITLE +
                     r"\s+)?" + NAME + r"(?:\s*,\s*[^<·|]{0,80})?")

    def sub(m):
        if his(m.group(0)) or not has_credit_marker(m.group(0)):
            return m.group(0)
        log.append(("trailing credit removed", m.group(0).strip()[:150]))
        return ""

    return pat.sub(sub, s)


def rule_slide_parenthetical(s, log):
    """(39 slides, Dr. X, Al-Azhar University) -> (39 slides)"""
    pat = re.compile(r"\(\s*(\d+)\s+slides?\s*,\s*(?:" + TITLE + r"\s+)?" + NAME +
                     r"(?:\s*,\s*[^)]{0,80})?\s*\)")

    def sub(m):
        log.append(("slide credit reduced", m.group(0)[:120] + " -> (" + m.group(1) + " slides)"))
        return "(" + m.group(1) + " slides)"

    return pat.sub(sub, s)


def rule_parenthetical_credit(s, log):
    """(Prof. X, University) with a personal title only."""
    pat = re.compile(r"\(\s*" + TITLE + r"\s+" + NAME + r"(?:\s*,\s*[^)]{0,80})?\s*\)")

    def sub(m):
        if his(m.group(0)):
            return m.group(0)
        log.append(("parenthetical credit removed", m.group(0)[:120]))
        return ""

    return pat.sub(sub, s)


def rule_label_prefix(s, log):
    """A quoted label that starts with a titled name: "Prof. X · The original map" """
    pat = re.compile(r'(["\'])' + TITLE + r"\s+" + NAME + r"\s*·\s*")

    def sub(m):
        if his(m.group(0)):
            return m.group(0)
        log.append(("name removed from label", m.group(0)[:120]))
        return m.group(1)

    return pat.sub(sub, s)


def rule_contacts(s, log):
    def kill(label):
        def f(m):
            log.append((label, m.group(0)[:110]))
            return ""
        return f

    s = CONTACT_URL.sub(kill("contact link removed"), s)
    s = TEL.sub(kill("tel link removed"), s)

    def mail(m):
        if m.group(0).lower() == "mostafaelshazly052@gmail.com":
            return m.group(0)
        log.append(("email removed", m.group(0)[:110]))
        return ""

    s = EMAIL.sub(mail, s)
    return TELEGRAM.sub(kill("telegram mention removed"), s)


def rule_old_author(s, log):
    # "Excellent, Yahya!" -> "Excellent!"
    s = re.sub(r",\s*(?:yahya\s+ali|justyahya|yahya)\b",
               lambda m: (log.append(("old-site author removed", m.group(0).strip()[:110])), "")[1],
               s, flags=re.I)

    def sub(m):
        log.append(("old-site author replaced", m.group(0)[:110]))
        return "Mostafa Elshazly"

    return OLD_AUTHOR.sub(sub, s)


def fix_file(path):
    raw = open(path, encoding="utf-8").read()
    s, log = raw, []
    s = rule_old_author(s, log)
    s = rule_credit_elements(s, log)
    s = rule_credit_chips(s, log)
    s = rule_trailing_credit(s, log)
    s = rule_slide_parenthetical(s, log)
    s = rule_parenthetical_credit(s, log)
    s = rule_label_prefix(s, log)
    s = rule_contacts(s, log)
    if s != raw:
        open(path, "w", encoding="utf-8").write(s)
    return log


def verify(path):
    s = open(path, encoding="utf-8").read()
    out = []
    checks = [
        ("email", EMAIL),
        ("contact link", CONTACT_URL),
        ("tel link", TEL),
        ("telegram", TELEGRAM),
        ("old-site author", OLD_AUTHOR),
        ("titled credit", re.compile(r"(?:" + TITLE + r")\s+" + NAME)),
        ("credit phrase", re.compile(r"(?:" + STRONG + r")\s+(?:" + TITLE + r"\s+)?" + NAME)),
    ]
    for label, rx in checks:
        for m in rx.finditer(s):
            text = m.group(0)
            if label == "email" and text.lower() == "mostafaelshazly052@gmail.com":
                continue
            if his(text):
                continue
            out.append((label, s.count("\n", 0, m.start()) + 1, text[:130]))
    return out


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else "."
    pages = sorted(glob.glob(os.path.join(root, "**", "*.html"), recursive=True))
    changed = []
    for p in pages:
        log = fix_file(p)
        if log:
            changed.append((os.path.relpath(p, root), log))

    print("=== REMOVED ===")
    if not changed:
        print("  nothing")
    for name, log in changed:
        print("  %s" % name)
        for what, detail in log:
            print("     - %-28s %s" % (what, detail))

    left = []
    for p in pages:
        for label, line, text in verify(p):
            left.append((os.path.relpath(p, root), label, line, text))
    print("\n=== STILL PRESENT ===")
    if not left:
        print("  nothing")
    for name, label, line, text in left:
        print("  %s:%d  %s: %s" % (name, line, label, text))

    return 1 if left else 0


if __name__ == "__main__":
    sys.exit(main())

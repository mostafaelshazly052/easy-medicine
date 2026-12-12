#!/usr/bin/env python3
"""Credits and contact routes sweep for Easy Medicine.

Removes contact routes that are not Mostafa Elshazly's, the old site owner's name,
and credit lines for people who are not the lecture's author. It never touches a
lecturer or source attribution: a Dr./Prof. name stays, including after "source:",
"based on the lectures of" and "lecture by", because the doctors' names belong on
their own files, explanations and questions.

  python3 sweep_credits.py [build-dir]

Fixes, prints what it removed, then verifies and exits non-zero if anything is left.
"""
import glob
import os
import re
import sys

HIS = r"mostafa\s+elshazly|mostafa\s+elsayed|مصطفى\s+الشاذلي"

# a person's name, and a personal title that marks someone as a lecturer
NAME = r"[A-Z][\w'’.-]+(?:\s+[A-Z][\w'’.-]+){1,3}"
TITLE = r"(?:Dr|Prof|Professor|Mr|Mrs|Ms|Eng|Assist\.?\s*Prof|Associate\s+Prof)\.?"

# credits for someone who is not the lecture's author
NON_LECTURER_LEAD = (r"(?:[Pp]repared\s+by|[Mm]ade\s+by|[Cc]reated\s+by|[Cc]ompiled\s+by|"
                     r"[Ee]dited\s+by|[Ww]ritten\s+by|[Aa]uthored\s+by|[Cc]ontributed\s+by|"
                     r"[Tt]hanks\s+to|[Cc]redit\s*:)")

CONTACT_URL = re.compile(
    r"(?:https?://)?(?:t\.me|telegram\.me|wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com|"
    r"facebook\.com|fb\.com|instagram\.com|youtube\.com|youtu\.be|tiktok\.com)/[^\s\"'<>)]*", re.I)
EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
TEL = re.compile(r"tel:[+0-9 ()-]{6,}", re.I)
TELEGRAM = re.compile(r"\btelegram\b", re.I)
OLD_OWNER = re.compile(r"yahya\s+ali|justyahya|\byahya\b", re.I)

# "prepared by <name>" but not "prepared by Dr. <name>"
NON_LECTURER_CREDIT = re.compile(
    r"(?P<lead>" + NON_LECTURER_LEAD + r")\s+(?!" + TITLE + r")(?P<name>" + NAME + r")")


def his(text):
    return re.search(HIS, text, re.I) is not None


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


def rule_old_owner(s, log):
    # "Excellent, Yahya!" -> "Excellent!"
    s = re.sub(r",\s*(?:yahya\s+ali|justyahya|yahya)\b",
               lambda m: (log.append(("old site owner removed", m.group(0).strip()[:110])), "")[1],
               s, flags=re.I)

    def sub(m):
        log.append(("old site owner replaced", m.group(0)[:110]))
        return "Mostafa Elshazly"

    return OLD_OWNER.sub(sub, s)


def rule_non_lecturer_credit(s, log):
    def sub(m):
        if his(m.group(0)):
            return m.group(0)
        log.append(("credit for someone else removed", m.group(0).strip()[:130]))
        return ""

    # an element that held nothing but that credit goes away with it
    whole = re.compile(r"<(?P<tag>p|div|span|small|li|em|i|b|strong)(?P<attrs>[^>]*)>\s*"
                       r"(?:" + NON_LECTURER_LEAD + r")\s+(?!" + TITLE + r")" + NAME +
                       r"(?:\s*[·,]\s*[^<>]{0,120})?\s*</(?P=tag)>")

    def whole_sub(m):
        if his(m.group(0)):
            return m.group(0)
        log.append(("credit line removed", re.sub(r"<[^>]+>", "", m.group(0)).strip()[:130]))
        return ""

    s = whole.sub(whole_sub, s)
    return NON_LECTURER_CREDIT.sub(sub, s)


def fix_file(path):
    raw = open(path, encoding="utf-8").read()
    s, log = raw, []
    s = rule_contacts(s, log)
    s = rule_old_owner(s, log)
    if path.endswith(".html"):
        s = rule_non_lecturer_credit(s, log)
    if s != raw:
        open(path, "w", encoding="utf-8").write(s)
    return log


def verify(path):
    s = open(path, encoding="utf-8").read()
    out = []
    for label, rx in [("email", EMAIL), ("contact link", CONTACT_URL), ("tel link", TEL),
                      ("telegram", TELEGRAM), ("old site owner", OLD_OWNER)]:
        for m in rx.finditer(s):
            text = m.group(0)
            if label == "email" and text.lower() == "mostafaelshazly052@gmail.com":
                continue
            if his(text):
                continue
            out.append((label, s.count("\n", 0, m.start()) + 1, text[:130]))
    if path.endswith(".html"):
        for m in NON_LECTURER_CREDIT.finditer(s):
            if his(m.group(0)):
                continue
            out.append(("credit for someone else", s.count("\n", 0, m.start()) + 1, m.group(0)[:130]))
    return out


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else "."
    files = [p for p in glob.glob(os.path.join(root, "**", "*"), recursive=True)
             if os.path.isfile(p) and ".git" not in p
             and p.endswith((".html", ".js", ".json", ".css", ".webmanifest"))]

    changed = []
    for p in files:
        log = fix_file(p)
        if log:
            changed.append((os.path.relpath(p, root), log))

    print("=== REMOVED ===")
    if not changed:
        print("  nothing")
    for name, log in changed:
        print("  %s" % name)
        for what, detail in log:
            print("     - %-30s %s" % (what, detail))

    left = []
    for p in files:
        for label, line, text in verify(p):
            left.append((os.path.relpath(p, root), label, line, text))
    print("\n=== STILL PRESENT ===")
    if not left:
        print("  nothing")
    for name, label, line, text in left:
        print("  %s:%d  %s: %s" % (name, line, label, text))

    print("\n=== LECTURER ATTRIBUTIONS KEPT (count only) ===")
    kept = 0
    for p in files:
        if p.endswith(".html"):
            kept += len(re.findall(TITLE + r"\s+" + NAME, open(p, encoding="utf-8").read()))
    print("  %d" % kept)
    return 1 if left else 0


if __name__ == "__main__":
    sys.exit(main())

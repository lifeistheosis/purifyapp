"""An old color name becomes the name of the role it stands for: text-paper is text-ink, bg-night is bg-page.

  python3 old-names.py <root>        says what it would change
  python3 old-names.py <root> -w     changes it
  python3 old-names.py <root> -w <file ...>     changes it in these files alone (catch-up.sh)

Every old name has the very color of its role in all 23 looks (app/pieces.css gives it so, and it was measured on the page,
January 2, 2027), so a page looks the same after it. Three kinds of place give an old name a color of their own, and are left:
the admin panel with every piece it draws, the website's front page where the accent is its own silver, and the prayer rope,
whose words are white on the wool in every look. A share of a color (text-paper/60) is not a name and is left: by-hand.mjs."""
import re, sys, glob, collections, os

root = os.path.abspath(sys.argv[1])
write = "-w" in sys.argv
only = {os.path.normpath(f) for f in sys.argv[3:]}
NAMES = r"paper|night-soft|night|gold-soft|gold|crimson-soft|premium-ink|premium-bright|premium-soft|premium|emerald-300|emerald-200"
TOKEN = re.compile(r'(?<![\w/.\\-])((?:[a-z0-9\[\]&_>=*"\'.()-]+:)*)(bg|text|border(?:-[trblsexy])?|ring|ring-offset|from|via|to|stroke|fill|divide|outline|decoration|placeholder|accent|caret)-(' + NAMES + r")(?![\w/-]|\\+/)")
ROLE = {"paper": "ink", "night": "page", "night-soft": "card", "gold": "accent", "gold-soft": "accent", "crimson-soft": "red", "premium": "accent", "premium-ink": "ink", "premium-bright": "ink", "premium-soft": "quiet", "emerald-300": "green", "emerald-200": "green"}
SAME_EVERYWHERE = {"paper", "night", "night-soft"}  # on the website's front page too

LEFT = ("components/admin/", "app/admin/", "app/(admin)/", "components/email/", "components/prayers/PrayerRope.tsx")
IMPORT = re.compile(r'(?:from|import)\s*\(?\s*["\']([^"\']+)["\']')


def found(spec, near):
    path = os.path.normpath(os.path.join(root, spec[2:])) if spec.startswith("@/") else os.path.normpath(os.path.join(os.path.dirname(near), spec)) if spec.startswith(".") else None
    return next((path + end for end in (".tsx", ".ts", "/index.tsx", "/index.ts", "") if path and os.path.isfile(path + end)), None)


def reached(roots):
    seen, queue = set(), list(roots)
    while queue:
        file = queue.pop()
        if file in seen:
            continue
        seen.add(file)
        queue += [f for f in (found(m.group(1), file) for m in IMPORT.finditer(open(file, errors="ignore").read())) if f and f.endswith((".tsx", ".ts"))]
    return seen


every = lambda *tops: [f for top in tops for end in ("tsx", "ts") for f in glob.glob(f"{root}/{top}/**/*.{end}", recursive=True)]
admin = reached(every("app/admin", "app/(admin)"))
front = reached([f"{root}/components/nav/AppNav.tsx", f"{root}/components/layout/Footer.tsx"] + every("components/marketing"))

# The tests that quote a page's own classes say the new name with it.
QUOTE = """compose calmHistory journeyPlus wordNew remindersOn whereFrom launchFrame churchToday arrivesWhole placeholderContrast youTab composeHead topBarStreak gateRunThreeSheets wordCardMirror""".split()

count, files = collections.Counter(), 0
for file in sorted(every("app", "components", "lib")):
    name = os.path.relpath(file, root)
    if only and name not in only:
        continue
    if ("__tests__" in name and os.path.basename(name).split(".")[0] not in QUOTE) or name.startswith(LEFT) or file in admin:
        continue
    text = open(file).read()

    def turn(m):
        before, prop, old = m.groups()
        if file in front and old not in SAME_EVERYWHERE:
            return m.group(0)
        role = ROLE[old]
        marks = [text.rfind(q, 0, m.start()) for q in "\"`'"]
        ends = [e for e in (text.find(q, m.end()) for q in "\"`'") if e > 0]
        beside = text[max(marks) : min(ends) if ends else m.end()]
        if prop == "text" and old == "night" and re.search(r"bg-(paper|gold|premium|accent|ink)(?![\w/-])", beside):
            role = "on"  # the word on a filled button
        if prop == "bg" and old == "paper" and re.search(r"text-(night|on-paper|on)(?![\w-])", beside):
            role = "accent"  # the filled button
        count[f"{prop}-{old} > {prop}-{role}"] += 1
        return f"{before}{prop}-{role}"

    new = TOKEN.sub(turn, text)
    if new != text:
        files += 1
        if write:
            open(file, "w").write(new)
for line, n in count.most_common():
    print(n, line)
print(sum(count.values()), "names in", files, "files")

"""What each walk of a gate run FOUND. GitHub shows a walk green when it ran to its end, whatever its log says.

  python3 -I docs/handoffs/gate-2.1-5-walks/actions/read_run.py <run> [an older run]
  python3 -I docs/handoffs/gate-2.1-5-walks/actions/read_run.py --here <folder> <walk>   (one walk, as it ends on GitHub's machine)

It fetches the run's walk-* artifacts (kept 14 days), counts the taps, and prints every line that says no. With an older
run it says which lines are new and which are gone, so only the new ones are left to judge. The self-test's planted
faults are left out: they have to fail. Reads only; about 15 seconds a run. (2026-12-28)

Not every walk says NO or FAIL. The looks' walks (guard, light) and the motion walks' page switches name a rule and how
many "finding(s)", the Arabic walk a page, the tests' logs end in .txt: until January 2, 2027 none of it was printed here,
and of the 41 walks of Android 130 that ended with a no, 22 had no line. So such a walk is named now, whatever its words.

A chat whose network does not let it fetch an artifact reads the same lines in each job's own log, where --here prints
them as the walk ends: gh api repos/<owner>/<repo>/actions/jobs/<job>/logs. (2027-01-02)
"""
import collections, concurrent.futures, io, json, pathlib, re, subprocess, sys, zipfile

REPO = "repos/lifeistheosis/purifyapp"


def gh(path, raw=False):
    out = subprocess.run(["gh", "api", path], capture_output=True, check=True).stdout
    return out if raw else json.loads(out)


def logs(run):
    found = [a for a in gh(f"{REPO}/actions/runs/{run}/artifacts?per_page=100")["artifacts"] if a["name"].startswith("walk-")]

    def one(a):
        with zipfile.ZipFile(io.BytesIO(gh(f"{REPO}/actions/artifacts/{a['id']}/zip", raw=True))) as z:
            return a["name"][5:], "\n".join(z.read(n).decode("utf-8", "replace") for n in z.namelist() if n.endswith((".log", ".txt")))

    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        return dict(pool.map(one, found))


def listed(text):
    """What a walk lists under a rule with its "finding(s)": each part and the screens it is on, up to an empty line."""
    rule = part = None
    for line in text.splitlines():
        if m := re.match(r"(\w+): \d+ finding\(s\)$", line):
            rule = m[1]
        elif not line.strip():
            rule = None
        elif rule and (m := re.match(r"    on \d+ screen\(s\): (.*)", line)):
            yield rule, part, m[1]
        elif rule:
            part = line.strip()


def noes(walks):
    out = collections.OrderedDict()
    for name, text in sorted(walks.items()):
        kind = re.sub(r"-?\d+$", "", name)
        seen = False
        if kind == "selftest":
            # The planted faults have to fail. A tool whose own test failed is another thing: what it says later counts for less.
            for tool, said in re.findall(r"^selftest (\S+) EXIT [1-9]\d* \S+ (.*)$", text, re.M):
                out.setdefault((kind, tool), f"{name} | {tool}: its own self-test failed: {said[:220]}")
            continue
        # The same part in English and in Arabic, in the dark and in the light, is one finding: the first walk that has it.
        # What a tap led to ("tap button ...") stands as a FAIL line of its own.
        for rule, part, screens in listed(text):
            if not part.startswith("tap "):
                seen = True
                looks = re.match(r"(guard|light)-", name)
                out.setdefault(("looks" if looks else kind, rule, re.sub(r"[\d.,]+", "#", part)[:90], screens), f"{name} | {screens} {rule}: {part[:260]}")
        for line in text.splitlines() if kind == "rtl" else ():
            if m := re.match(r"  (?:ar|ur) (\S+): (.*)", line):
                seen = True
                out.setdefault((kind, m[1], re.sub(r"[\d.,]+|announced as \w+", "#", m[2])[:110]), f"{name} | {line.strip()[:300]}")
        for line in text.splitlines():
            # The chain's own line, "<walk> EXIT 1 <hour> <the walk's last line>", only repeats what stands below it.
            if not re.search(r"^\s+NO  |FAIL", line) or re.match(r"^\s*ok ", line, re.I) or re.search(r" EXIT \d+ \d\d:", line):
                continue
            said = line.strip()
            m = re.match(r'FAIL (\S+) (\w+)(?: "([^"]*)")?: (\w+)', said)
            key = (kind, m[1], (m[3] or "")[:40], m[4]) if m else (kind, re.sub(r"[\d.,]+", "#", said)[:110])
            out.setdefault(key, f"{name} | {said[:300]}")
            seen = True
        if not seen and (m := re.search(r"^\S+(?: --\S+)* EXIT [1-9]\d* .*$", text, re.M)):
            out.setdefault((kind, "no words"), f"{name} | ended with a no, and none of its words is known here; read its log: {m[0][:200]}")
    return out


if sys.argv[1] == "--here":
    found = sorted(p for p in pathlib.Path(sys.argv[2]).iterdir() if p.suffix in (".log", ".txt"))
    said = noes({sys.argv[3]: "\n".join(p.read_text("utf-8", "replace") for p in found)})
    print("\n".join([f"{len(said)} lines say no", *said.values()]))
    sys.exit()
run = logs(sys.argv[1])
now = noes(run)
taps = [tuple(map(int, t)) for text in run.values() for t in re.findall(r"^\d+ screens, (\d+) controls tapped, (\d+) failed", text, re.M)]
print(f"{len(run)} walks with a record; {sum(t[0] for t in taps)} controls tapped, {sum(t[1] for t in taps)} failed; {len(now)} lines say no")
if len(sys.argv) < 3:
    print("\n".join(now.values()))
else:
    then = noes(logs(sys.argv[2]))
    new, gone = [k for k in now if k not in then], [k for k in then if k not in now]
    print(f"beside run {sys.argv[2]}: {len(now) - len(new)} the same, {len(new)} new, {len(gone)} gone\n")
    print("\n".join(["NEW   " + now[k] for k in new] + [""] + ["gone  " + then[k][:180] for k in gone]))

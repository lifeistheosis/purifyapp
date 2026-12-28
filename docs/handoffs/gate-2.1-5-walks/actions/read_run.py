"""What each walk of a gate run FOUND. GitHub shows a walk green when it ran to its end, whatever its log says.

  python3 -I docs/handoffs/gate-2.1-5-walks/actions/read_run.py <run> [an older run]

It fetches the run's walk-* artifacts (kept 14 days), counts the taps, and prints every line that says no. With an older
run it says which lines are new and which are gone, so only the new ones are left to judge. The self-test's planted
faults are left out: they have to fail. Reads only; about 15 seconds a run. (2026-12-28)
"""
import collections, concurrent.futures, io, json, re, subprocess, sys, zipfile

REPO = "repos/lifeistheosis/purifyapp"


def gh(path, raw=False):
    out = subprocess.run(["gh", "api", path], capture_output=True, check=True).stdout
    return out if raw else json.loads(out)


def logs(run):
    found = [a for a in gh(f"{REPO}/actions/runs/{run}/artifacts?per_page=100")["artifacts"] if a["name"].startswith("walk-")]

    def one(a):
        with zipfile.ZipFile(io.BytesIO(gh(f"{REPO}/actions/artifacts/{a['id']}/zip", raw=True))) as z:
            return a["name"][5:], "\n".join(z.read(n).decode("utf-8", "replace") for n in z.namelist() if n.endswith(".log"))

    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        return dict(pool.map(one, found))


def noes(walks):
    out = collections.OrderedDict()
    for name, text in sorted(walks.items()):
        kind = re.sub(r"-?\d+$", "", name)
        if kind == "selftest":
            continue
        for line in text.splitlines():
            if not re.search(r"^\s+NO  |FAIL", line) or re.match(r"^\s*ok ", line, re.I):
                continue
            said = line.strip()
            m = re.match(r'FAIL (\S+) (\w+)(?: "([^"]*)")?: (\w+)', said)
            key = (kind, m[1], (m[3] or "")[:40], m[4]) if m else (kind, re.sub(r"[\d.,]+", "#", said)[:110])
            out.setdefault(key, f"{name} | {said[:300]}")
    return out


run = logs(sys.argv[1])
now = noes(run)
taps = [tuple(map(int, t)) for text in run.values() for t in re.findall(r"(\d+) controls tapped, (\d+) failed", text)]
print(f"{len(run)} walks with a record; {sum(t[0] for t in taps)} controls tapped, {sum(t[1] for t in taps)} failed; {len(now)} lines say no")
if len(sys.argv) < 3:
    print("\n".join(now.values()))
else:
    then = noes(logs(sys.argv[2]))
    new, gone = [k for k in now if k not in then], [k for k in then if k not in now]
    print(f"beside run {sys.argv[2]}: {len(now) - len(new)} the same, {len(new)} new, {len(gone)} gone\n")
    print("\n".join(["NEW   " + now[k] for k in new] + [""] + ["gone  " + then[k][:180] for k in gone]))

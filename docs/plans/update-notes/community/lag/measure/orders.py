# Every order of the patches that touch the privacy page, each subset of them: does each lie, and is the tree the same?
#   python3 orders.py <docs/plans/update-notes, as a full path> <a clean tree of its own: what is not committed there is lost>
import itertools, subprocess, sys
N, tree = sys.argv[1:3]
P = {"step-7-privacy": f"{N}/community/lag/step-7-privacy.patch", "privacy-line": f"{N}/community/account/privacy-line.patch", "switches": f"{N}/admin/switches-privacy.patch", "report": f"{N}/admin/report-translation.patch"}
ONLY = ["--include=components/legal/PrivacyText.tsx", "--include=lib/admin/__tests__/privacyLines.test.ts"]
git = lambda *a: subprocess.run(["git", "-C", tree, *a], capture_output=True, text=True)
bad = 0; tried = 0
for n in range(1, len(P) + 1):
    for subset in itertools.combinations(P, n):
        trees = set()
        for order in itertools.permutations(subset):
            git("checkout", "-q", "--", ".")
            tried += 1
            for name in order:
                r = git("apply", *ONLY, P[name])
                if r.returncode:
                    bad += 1
                    print("does not lie:", " > ".join(order), "at", name, r.stderr.strip().splitlines()[:2])
                    break
            else:
                trees.add(git("diff").stdout)
        if len(trees) != 1:
            bad += 1
            print("not one tree:", subset, len(trees))
git("checkout", "-q", "--", ".")
print(f"{tried} orders tried, {bad} bad")

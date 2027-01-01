# A patch whose hunks lie close beside another's: one line of context before each change and three after, or as named.
#   git diff -U3 -- <files> | python3 cut.py <before> <after>
import re
import sys

before, after = int(sys.argv[1]), int(sys.argv[2])
out, hunk, head = [], [], None


def close():
    """One hunk, its outer context cut to what was asked for, its four numbers counted again."""
    global hunk, head
    if head is None:
        return
    old, new, tail = int(head[1]), int(head[2]), head[3]
    first = next(i for i, l in enumerate(hunk) if l[0] in "+-")
    last = max(i for i, l in enumerate(hunk) if l[0] in "+-")
    lead = max(0, first - before)
    old, new = old + lead, new + lead
    body = hunk[lead : last + 1 + after]
    o = sum(1 for l in body if l[0] in " -")
    n = sum(1 for l in body if l[0] in " +")
    out.append(f"@@ -{old},{o} +{new},{n} @@{tail}\n")
    out.extend(body)
    hunk, head = [], None


for line in sys.stdin:
    m = re.match(r"@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)", line)
    if m:
        close()
        head = [None, m[1], m[2], m[3]]
    elif head is not None and line[0] in " +-":
        hunk.append(line)
    else:
        close()
        out.append(line)
close()
sys.stdout.write("".join(out))

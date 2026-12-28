#!/bin/bash
# iphonebar.sh <an iPhone's export> <a copy> : the same export with the iPhone's own rule made true. Its bar is 65 where the engine knows -webkit-touch-callout; Chromium does not, so
# there an iPhone would show Android's 80. The copy is of hard links; only the style sheets that hold the rule are written anew.
set -e; from="$1"; to="$2"; mkdir -p "$(dirname "$to")"; rm -rf "$to"; cp -al "$from" "$to"; n=0
for f in $(grep -rl -- "-webkit-touch-callout" "$to" --include=*.css); do
  python3 - "$f" <<'PY'
import os, re, sys
p = sys.argv[1]; s = open(p, encoding="utf-8").read()
new = re.sub(r"@supports not \(-webkit-touch-callout:\s*none\)", "@supports not (display:block)", s)
new = re.sub(r"@supports \(-webkit-touch-callout:\s*none\)", "@supports (display:block)", new)
if new != s:
    os.unlink(p); open(p, "w", encoding="utf-8").write(new); print("written:", p.split("/")[-1], len(re.findall("@supports", s)), "rules of its kind,", s.count("touch-callout"), "names")
PY
done

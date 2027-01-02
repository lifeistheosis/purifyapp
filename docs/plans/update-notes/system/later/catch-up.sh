#!/usr/bin/env bash
# For a chat that has work of its own not yet pushed when the last pass over the color names lands (January 2, 2027).
# Everything of its own committed, in its copy of the repository:
#
#   git fetch origin ccr-07896cf2-bo0afd && git show FETCH_HEAD:docs/plans/update-notes/system/later/catch-up.sh | bash
#
# It merges what landed before the pass, gives the chat's own files the new names, and then merges the pass. Both sides say the
# same names by then, so a line meets itself. Where the chat had changed the very line too, its own line is kept: it has the new
# name already. Nothing is pushed. A conflict that is a true one is left as git leaves it, and said.
set -u
cd "$(git rev-parse --show-toplevel)" || exit 1
T=$(git rev-parse "${CATCH_TO:-FETCH_HEAD}"); HERE=docs/plans/update-notes/system/later
[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "Commit your own work first, then run it again."; exit 1; }
L=$(git log "$T" --format=%H -1 --fixed-strings --grep="The one design: one set of names, and a look is a list of values (N57)")
[ -n "$L" ] || { echo "The last pass is not on the branch yet."; exit 1; }
if git merge-base --is-ancestor "$L" HEAD || git merge-base --is-ancestor HEAD "$T"; then git merge --no-edit "$T" | tail -1; exit; fi
git merge -q --no-edit "$L^" || { echo "This conflict is not of the names: another chat's work landed before the pass. Mend it, commit, and run this again."; exit 1; }
W=$(mktemp -d)
OWN=$(git diff --name-only --diff-filter=d "$L^" HEAD -- app components lib | grep -E '\.tsx?$')
if [ -n "$OWN" ]; then
  git show "$L:$HERE/old-names.py" > "$W/old-names.py"
  echo "$OWN" | tr '\n' '\0' | xargs -0 python3 "$W/old-names.py" . -w | tail -1
  git diff --quiet || git commit -qam "The new color names in this chat's own files (N57)"
fi
if ! git merge -q --no-edit "$L" > /dev/null; then
  for f in $(git diff --name-only --diff-filter=U); do
    if [[ "$f" =~ ^(app|components)/.*\.tsx?$ ]] && git cat-file -e ":1:$f" 2>/dev/null && git cat-file -e ":2:$f" 2>/dev/null && git cat-file -e ":3:$f" 2>/dev/null; then
      for n in 1 2 3; do git show ":$n:$f" > "$W/$n"; done
      git merge-file --ours -p "$W/2" "$W/1" "$W/3" > "$f" && git add "$f" && echo "your line kept: $f"
    fi
  done
  LEFT=$(git diff --name-only --diff-filter=U)
  [ -z "$LEFT" ] || { echo "Yours to mend, then commit:"; echo "$LEFT"; exit 1; }
  git commit -q --no-edit
fi
git merge -q --no-edit "$T" && echo "Caught up. Run the types and the tests beside your files; a page with a new color typed by hand: node scripts/by-hand.mjs"

#!/usr/bin/env bash
# Gate 2.0-1, part 5: every fault mended for 2.0 (docs/plans/v2.0/SCOPE.md, section B: the walk notes, readers'
# reports and gate findings since the 1.9 store build) has its own test that fails on the old code. The old code is
# 6700c2e65, the main commit the 1.9 store builds were cut from (Android build 101). The head's version of each
# item's tests is put into a worktree of it and run there, then on the head; a test proves its item when it fails
# there (or fails to load: what it proves did not exist) and passes here. B6 has no test: four page switches no walk
# could reproduce, met again by this gate's motion walk.
#   bash docs/handoffs/gate-20-walks/notes-old20.sh <scratch dir>
set -u
cd /home/user/purifyapp
W=${1:?scratch dir}/old-6700c2e65
OLD=6700c2e65
ITEMS=(
  "B1-german-urdu:lib/today/__tests__/readingsMoreContrast.test.ts lib/theology/__tests__/rowTitlesWhole.test.ts"
  "B2-pentecost-twice:lib/history/__tests__/alongTheLine.test.ts"
  "B3-journal-tab:lib/nav/__tests__/tabLit.test.ts lib/nav/__tests__/tabBar.test.ts"
  "B4-practise-44px:lib/ui/__tests__/practiseTargets.test.ts"
  "B5-community-link:lib/community/__tests__/linkedPostFirst.test.ts"
  "B7-hidden-lines:lib/ui/__tests__/hiddenLinesNoRoom.test.ts"
  "B8-one-colon:lib/onboarding/__tests__/week.test.ts"
  "B9-testers-mark:lib/onboarding/__tests__/testersMark.test.ts"
  "B10-heartbeat:lib/ops/__tests__/emailAfterAnswer.test.ts"
  "B11-verse-listen:lib/today/__tests__/versePartTimes.test.ts lib/today/__tests__/verseListen.test.ts"
  "B12-pull-onward:lib/reader/__tests__/pullOnward.test.ts"
  "B13-saint-web:lib/saints/__tests__/webMotion.test.ts lib/saints/__tests__/webScreen.test.ts"
)
[ -d "$W" ] || git worktree add --detach "$W" "$OLD" > /dev/null 2>&1
ln -sfn /home/user/purifyapp/node_modules "$W/node_modules"
ALL=()
for n in "${ITEMS[@]}"; do for f in ${n#*:}; do ALL+=("$f"); done; done
for f in $(printf '%s\n' "${ALL[@]}" | sort -u); do mkdir -p "$W/$(dirname "$f")"; cp "$f" "$W/$f"; done
for n in "${ITEMS[@]}"; do
  item=${n%%:*}
  for f in ${n#*:}; do
    old=$(cd "$W" && npx vitest run "$f" 2>&1 | grep -E 'Tests |Test Files|Error:|FAIL' | tr -s ' ' | tr '\n' ' ' | cut -c1-260)
    new=$(npx vitest run "$f" 2>&1 | grep -E 'Tests |Test Files' | tr -s ' ' | tr '\n' ' ' | cut -c1-200)
    echo "$item | $f | OLD: $old | HEAD: $new"
  done
done
git worktree remove --force "$W" > /dev/null 2>&1

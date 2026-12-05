#!/usr/bin/env bash
# Gate 2.0-2, part 5: every fault mended has its own test that fails on the old code. Two sets, each against the code
# its faults were found on:
#   - the 1.9 faults (docs/plans/v2.0/SCOPE.md, section B), on 6700c2e65, the main commit the 1.9 store builds were
#     cut from (Android build 101), as Gate 2.0-1 ran them (gate-20-walks/notes-old20.sh);
#   - test build 102's walk notes (docs/plans/v2.0/build-102.md, notes 2, 3, 4, 6, 7 and 8) and the faults Gate 2.0-1
#     found on build 102's export, on 14cff528, the commit build 102 was cut from. Notes 1 and 5 are designs waiting
#     for his yes, not faults.
# The head's version of each item's tests is put into a worktree of the old commit and run there, then on the head; a
# test proves its item when it fails there (or fails to load: what it proves did not exist) and passes here.
#   bash docs/handoffs/gate-21-walks/notes-old21.sh <scratch dir>
set -u
cd /home/user/purifyapp
SCRATCH=${1:?scratch dir}
B19=(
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
B102=(
  "N2-theme-light:lib/settings/__tests__/modeLight.test.ts"
  "N3-continue-reading:lib/bible/__tests__/noteCardMotion.test.ts lib/bible/__tests__/noteEnds.test.ts"
  "N4-sheet-rising:lib/bible/__tests__/commentaryHost.test.ts lib/bible/__tests__/sheetCards.test.ts lib/ui/__tests__/warmFaces.test.ts"
  "N6-every-chant:lib/player/__tests__/chants.test.ts"
  "N7-greek-switch:lib/bible/__tests__/greekSwitch.test.ts"
  "N8-word-sheet:lib/bible/__tests__/wordSheetClear.test.ts"
  "G20-whats-new-44:lib/whatsNew/__tests__/releaseCard.test.ts"
  "G20-fold-glide:lib/ui/__tests__/foldGlide.test.ts"
  "G20-motion:lib/ui/__tests__/gateTwentyMotion.test.ts"
  "G21-bar-copies:lib/ui/__tests__/barCopies.test.ts"
  "G21-book-carry:lib/prayers/__tests__/bookCarry.test.ts"
)
run_set() {
  local OLD=$1; shift
  local W=$SCRATCH/old-$OLD
  [ -d "$W" ] || git worktree add --detach "$W" "$OLD" > /dev/null 2>&1
  ln -sfn /home/user/purifyapp/node_modules "$W/node_modules"
  local ALL=() n f
  for n in "$@"; do for f in ${n#*:}; do ALL+=("$f"); done; done
  for f in $(printf '%s\n' "${ALL[@]}" | sort -u); do mkdir -p "$W/$(dirname "$f")"; cp "$f" "$W/$f"; done
  for n in "$@"; do
    for f in ${n#*:}; do
      old=$(cd "$W" && npx vitest run "$f" 2>&1 | grep -E 'Tests |Test Files|Error:|FAIL' | tr -s ' ' | tr '\n' ' ' | cut -c1-260)
      new=$(npx vitest run "$f" 2>&1 | grep -E 'Tests |Test Files' | tr -s ' ' | tr '\n' ' ' | cut -c1-200)
      echo "${n%%:*} | $f | OLD $OLD: $old | HEAD: $new"
    done
  done
  git worktree remove --force "$W" > /dev/null 2>&1
}
run_set 6700c2e65 "${B19[@]}"
run_set 14cff528 "${B102[@]}"

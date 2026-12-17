#!/usr/bin/env bash
# Gate 2.1-1, part 5: every fault mended has its own test that fails on the old code. Since test build 111 (39cdaf15,
# the commit build 111 and the 2.0 store builds were cut from) he gave no walk notes on a build; what was mended for
# 2.1 in this chat is his fifty (docs/plans/suggestions/2026-12-14-fifty.md, "Built for 2.1" and "do recommended") and
# his note of 2026-12-17 on the computer's month (lib/ui/__tests__/calendarCellFits.test.ts). Each test this chat
# added or changed for them since 2026-12-14 (47) is put, in the head's version, into a worktree of 39cdaf15 and run
# there, then on the head: a test proves its item when it fails there (or fails to load: what it proves did not
# exist) and passes here. One that passes on both is named: it holds a screen as it already was, or a change made in
# its own file, and proves no item by itself.
#   bash docs/handoffs/gate-2.1-1-walks/notes-old.sh <scratch dir>
set -u
cd /home/user/purifyapp
SCRATCH=${1:?scratch dir}
OLD=39cdaf15
TESTS=(
  lib/bible/__tests__/readerScreen.test.ts
  lib/billing/__tests__/priceBeforeSignIn.test.ts
  lib/calendar/__tests__/fastFoods.test.ts
  lib/calendar/__tests__/saidOnce.test.ts
  lib/community/__tests__/clergyActive.test.ts
  lib/community/__tests__/compose.test.ts
  lib/community/__tests__/composeHead.test.ts
  lib/community/__tests__/feedFirstScreen.test.ts
  lib/community/__tests__/noDislike.test.ts
  lib/faq/__tests__/sectionFaq.test.ts
  lib/fasting/__tests__/build95.test.ts
  lib/journal/__tests__/waysIn.test.ts
  lib/nav/__tests__/fiftyRoutes.test.ts
  lib/nav/__tests__/footerToday.test.ts
  lib/nav/__tests__/oneSettings.test.ts
  lib/nav/__tests__/oneTopBar.test.ts
  lib/nav/__tests__/tabHeader.test.ts
  lib/onboarding/__tests__/fastNotApplied.test.ts
  lib/player/__tests__/chantAtHand.test.ts
  lib/prayers/__tests__/prayerPages.test.ts
  lib/prayers/__tests__/prayersHome.test.ts
  lib/prayers/__tests__/ruleEnd.test.ts
  lib/prayers/__tests__/sourceOnce.test.ts
  lib/premium/__tests__/paywallR2.test.ts
  lib/premium/__tests__/plusParts.test.ts
  lib/premium/__tests__/sheetParts.test.ts
  lib/profile/__tests__/badgesToEarn.test.ts
  lib/reading/__tests__/room.test.ts
  lib/saints/__tests__/askOrder.test.ts
  lib/saints/__tests__/pronoun.test.ts
  lib/saints/__tests__/saintsToday.test.ts
  lib/search/__tests__/oneField.test.ts
  lib/settings/__tests__/litPanels.test.ts
  lib/streak/__tests__/topBarStreak.test.ts
  lib/today/__tests__/churchToday.test.ts
  lib/today/__tests__/greeting.test.ts
  lib/today/__tests__/greetingRender.test.ts
  lib/ui/__tests__/calendarCellFits.test.ts
  lib/ui/__tests__/fifteenScreens.test.ts
  lib/ui/__tests__/gateConfirmRun.test.ts
  lib/ui/__tests__/gateWordsOnPictures.test.ts
  lib/ui/__tests__/phoneTextSize.test.ts
  lib/ui/__tests__/textFloor.test.ts
  lib/ui/__tests__/touchTargets.test.ts
  lib/ui/__tests__/wordsOnPicturesMends.test.ts
  lib/whatsNew/__tests__/tour20.test.ts
  lib/you/__tests__/youTab.test.ts
)
W=$SCRATCH/old-$OLD
[ -d "$W" ] || git worktree add --detach "$W" "$OLD" > /dev/null 2>&1
ln -sfn /home/user/purifyapp/node_modules "$W/node_modules"
for f in "${TESTS[@]}"; do mkdir -p "$W/$(dirname "$f")"; cp "$f" "$W/$f"; done
for f in "${TESTS[@]}"; do
  old=$(cd "$W" && npx vitest run "$f" 2>&1 | grep -E 'Tests |Test Files|Error:|FAIL' | tr -s ' ' | tr '\n' ' ' | cut -c1-260)
  new=$(npx vitest run "$f" 2>&1 | grep -E 'Tests |Test Files' | tr -s ' ' | tr '\n' ' ' | cut -c1-200)
  echo "$f | OLD $OLD: $old | HEAD: $new"
done
git worktree remove --force "$W" > /dev/null 2>&1

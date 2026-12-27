#!/usr/bin/env bash
# The new commit's own folders: Android's export (new), the iPhone's (new-ios), the website against the made-up house (new-web).
# n1-make.sh <commit>   one after the other; each says when it is done in /home/user/my/n1-make.txt
C="$1"; S=/home/user/my; T=$S/n1-make.txt; : > $T; say() { echo "$(date -u +%H:%M:%S) $*" >> $T; }
cd /home/user/purifyapp && git fetch -q origin ccr-07896cf2-bo0afd; git cat-file -e "$C^{commit}" || { say "no such commit"; exit 1; }
git diff --quiet 8c84d4a1c "$C" -- package.json package-lock.json && say "the packages are the same" || say "THE PACKAGES CHANGED: npm ci in the new trees"
for n in new new-ios new-web; do [ -d /home/user/$n ] || git worktree add -q --detach /home/user/$n "$C"; [ -d /home/user/$n/node_modules ] || cp -al /home/user/gate/node_modules /home/user/$n/node_modules; done; say "three folders at $(git -C /home/user/new rev-parse --short HEAD)"
(cd /home/user/new && npx next typegen && node scripts/gate/export.mjs --platform android) > $S/n1-android.log 2>&1; say "Android's export: $? $(du -sm /home/user/new/out | cut -f1) MB"
(cd /home/user/new-web && . /home/user/house/env.sh && export NEXT_PUBLIC_SITE_URL=https://purifyapp.net && npx next typegen && npm run build) > $S/n1-web.log 2>&1; say "the website against the made-up house: $?"
(cd /home/user/new-ios && npx next typegen && node scripts/gate/export.mjs --platform ios) > $S/n1-ios.log 2>&1; say "the iPhone's export: $? $(du -sm /home/user/new-ios/out | cut -f1) MB"

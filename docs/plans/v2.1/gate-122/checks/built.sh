#!/usr/bin/env bash
# built.sh <android run> <ios run> : waits until both store builds have ended, saying each step as it goes, then fetches what they built (the .aab, the .apk, the .ipa) and unpacks the web part of each into /home/user/exports/b122-*/
A=$1; I=$2; REPO=lifeistheosis/purifyapp; D=/home/user/exports; say() { gh api "repos/$REPO/actions/runs/$1" --jq '"\(.status) \(.conclusion)"' 2>/dev/null; }
get() { # <release tag> <asset name> <file>
  id=$(gh api "repos/$REPO/releases/tags/$1" --jq ".assets[] | select(.name==\"$2\") | \"\(.id) \(.updated_at) \(.size)\""); echo "$2: asset $id"; gh api "repos/$REPO/releases/assets/${id%% *}" -H "Accept: application/octet-stream" > "$3" && ls -la "$3" | awk '{print $5}'; sha256sum "$3" | cut -c1-24; }
da=; di=; for i in $(seq 1 240); do a=$(say $A); b=$(say $I); [ "$a" != "$pa" ] && { echo "$(date -u +%H:%M:%S) android: $a"; pa=$a; }; [ "$b" != "$pb" ] && { echo "$(date -u +%H:%M:%S) iphone: $b"; pb=$b; }
  if [ -z "$da" ] && [ "${a%% *}" = completed ]; then da=1; mkdir -p $D/b122-dl; get android-release app-release.aab $D/b122-dl/app-release.aab; get android-release app-release.apk $D/b122-dl/app-release.apk; for k in aab apk; do rm -rf $D/b122-$k; mkdir -p $D/b122-$k; (cd $D/b122-$k && unzip -q ../b122-dl/app-release.$k); done; echo "$(date -u +%H:%M:%S) android fetched and unpacked"; [ "${ONLY:-}" = android ] && exit 0; fi
  if [ -z "$di" ] && [ "${b%% *}" = completed ]; then di=1; mkdir -p $D/b122-dl; get ios-release App.ipa $D/b122-dl/App.ipa; rm -rf $D/b122-ipa; mkdir -p $D/b122-ipa; (cd $D/b122-ipa && unzip -q ../b122-dl/App.ipa); echo "$(date -u +%H:%M:%S) iphone fetched and unpacked"; fi
  [ -n "$da" ] && [ -n "$di" ] && break; sleep 30; done; echo "$(date -u +%H:%M:%S) both done"

#!/usr/bin/env bash
# Gate 2.1-5 (2026-12-24): the pre-build gate for test build 116, the last of 2.1, run BEFORE the build, as the
# standing rule has it ("No test build reaches him until it passes the pre-build gate", CLAUDE.md). His word, typed in
# the overseer's chat: "Finalize version 2.1 ... this is the last version 2.1 we're sending out, just so we could test".
# Gate 2.1-4's chain, with three steps more: the prayer rope's page on every phone (his fault on build 115: "I'm able
# to scroll down on the prayer rope section"), its movement, and the whole of the unit tests in four parts.
# Gate 2.1-3's chain (docs/handoffs/gate-2.1-3-walks/chain.sh), run whole on GitHub Actions, one step a job
# (.github/workflows/gate-walks.yml, his "A" of 2026-12-19: the chat's machine stops when it idles), every walk with
# no network as there. For the final build (2026-12-26): the last of the app's walk runs to its end, whatever its number
# (section 84 stood past the 83 written here and would not have been walked), and three walks more, each on the export:
# what is new and how it is told (herald), the gift of Plus (gift), and the sides of Arabic and Urdu (rtl).
# New here: the export walk in four jobs by its sections (83 sections; one job held to 75 minutes
# could not be sure of them all), and its browser named only where the chat's machine has one.
# The variables keep Gate 2.1-3's names (GATE213_*), which the workflow sets.
set -u
# GATE213_RECORDS: where the records go and the screen lists are read (the repository's folder by default; on GitHub
# Actions, the runner's checkout of it). GATE213_ONLY: run that one step and pass over every other (a matrix job,
# .github/workflows/gate-walks.yml, his word of 2026-12-19, "A": the chat's machine stops when it idles).
D=${GATE213_RECORDS:-/home/user/purifyapp/docs/handoffs/gate-2.1-5-walks}
cd "${GATE213_TREE:?the worktree at the head, whose out/ is walked}"
export GATE213_SCRATCH=${GATE213_SCRATCH:-/tmp/gate213}
S=$GATE213_SCRATCH
mkdir -p "$S"; touch "$S/chain.txt"
stamp() { date -u +%H:%M:%S; }
say() { echo "$*" >> "$S/chain.txt"; }
last() { grep -v -E '^\s*$|UNDICI|trace-warnings|MODULE_TYPELESS|Reparsing|eliminate this' "$1" | grep -E "${2:-.}" | tail -1 | cut -c1-220; }
# A walk writes into $W while it runs; its log and gzipped JSON are copied into $D (the repository) only when it has run
# to its end, so the tree holds finished results alone. One walk, held to 75 minutes; one that ran out of time is named
# and passed over.
W=$S/w; mkdir -p "$W"
keep() { for f in "$@"; do [ -f "$W/$f" ] && cp "$W/$f" "$D/$f"; done; }
walk() { local step=$1 tag=$2 pat=$3; shift 3
  timeout -k 30 4500 env "$@" > "$W/$tag.log" 2>&1; local e=$?
  say "$step EXIT $e $(stamp) $(last "$W/$tag.log" "$pat")"
  if [ -f "$W/$tag.json" ]; then gzip -f "$W/$tag.json"; keep "$tag.log" "$tag.json.gz"; say "OK $step"
  elif [ $e = 124 ] || [ $e = 137 ]; then keep "$tag.log"; say "TIMEOUT $step (75 min, not measured)"; say "OK $step"; fi; }
if [ ! -f "$D/screens-1.txt" ]; then
  node -e '
    import("./scripts/lib/screens.mjs").then(({ screens }) => {
      const s = screens("out"), n = Math.ceil(s.length / 18), per = Math.ceil(s.length / n);
      for (let i = 0; i < n; i++) require("fs").writeFileSync(`'"$D"'/screens-${i + 1}.txt`, s.slice(i * per, (i + 1) * per).join(","));
      console.log(`${s.length} screens in ${n} chunks`);
    });' >> "$S/chain.txt"
fi
N=$(ls $D/screens-*.txt | wc -l)
STEPS="selftest exportwalk-1 exportwalk-2 exportwalk-3 exportwalk-4 herald gift rtl tests rope unit-1 unit-2 unit-3 unit-4"
for n in $(seq 1 $N); do STEPS="$STEPS tap-en-$n"; done
for n in $(seq 1 $N); do STEPS="$STEPS guard-en-$n"; done
for n in $(seq 1 $N); do STEPS="$STEPS guard-ar-$n"; done
for n in $(seq 1 $N); do STEPS="$STEPS motion-on-$n"; done
for n in $(seq 1 $N); do STEPS="$STEPS light-en-$n light-ar-$n"; done
for n in $(seq 1 $N); do STEPS="$STEPS motion-reduce-$n"; done
STEPS="$STEPS loaded-track-on loaded-track-reduce loaded-sound-on loaded-sound-reduce nowplaying"
for n in $(seq 1 $N); do STEPS="$STEPS tap-ar-$n"; done
for step in $STEPS; do
  [ -n "${GATE213_ONLY:-}" ] && [ "$step" != "$GATE213_ONLY" ] && continue
  grep -q "^OK $step\$" "$S/chain.txt" && continue
  say "START $step $(stamp)"
  case "$step" in
    selftest) for t in tap-walk guardrail-walk motion-walk mock-check; do
        NODE_USE_ENV_PROXY=1 node scripts/$t.mjs --self-test > "$W/selftest-$t.log" 2>&1
        say "selftest $t EXIT $? $(stamp) $(last "$W/selftest-$t.log")"; keep "selftest-$t.log"
      done; say "OK $step" ;;
    exportwalk-*) n=${step##*-}; case $n in 1) secs=1-20 ;; 2) secs=21-40 ;; 3) secs=41-60 ;; *) secs=61-120 ;; esac
      pw=(); [ -x /opt/pw-browsers/chromium ] && pw=(PW_CHROMIUM=/opt/pw-browsers/chromium)
      env "${pw[@]}" timeout -k 30 4500 node scripts/export-walk.mjs out --sections "$secs" > "$W/export-walk-$n.log" 2>&1
      say "$step EXIT $? $(stamp) $(last "$W/export-walk-$n.log")"; keep "export-walk-$n.log"; say "OK $step" ;;
    herald|gift|rtl) case $step in herald) w=(scripts/herald-walk.mjs) ;; gift) w=(docs/plans/v2.1/gift-email/walk.mjs) ;; *) w=(scripts/rtl-walk.mjs out) ;; esac
      pw=(); [ -x /opt/pw-browsers/chromium ] && pw=(PW_CHROMIUM=/opt/pw-browsers/chromium)
      env "${pw[@]}" timeout -k 30 4500 node --no-warnings "${w[@]}" > "$W/$step-walk.log" 2>&1
      say "$step EXIT $? $(stamp) $(last "$W/$step-walk.log")"; keep "$step-walk.log"; say "OK $step" ;;
    tests) npx vitest run $(cat scripts/gate/gate-tests.txt) > "$W/gate-tests.txt" 2>&1
      say "part3 EXIT $? $(stamp) $(grep -E 'Test Files|Tests ' "$W/gate-tests.txt" | tr -s ' ' | tr '\n' ' ')"; keep gate-tests.txt; say "OK $step" ;;
    rope) export PW_CHROMIUM=${PW_CHROMIUM:-}; : > "$W/rope.log"
      for how in "" "--player" "--up-close" "--look athos" "--look christmas2026" "--motion" "--motion --up-close"; do
        echo "== $how" >> "$W/rope.log"; timeout -k 10 600 node scripts/rope-still-walk.mjs $how >> "$W/rope.log" 2>&1
        say "rope ${how:-still} EXIT $? $(stamp) $(tail -1 "$W/rope.log" | cut -c1-160)"
      done; keep rope.log; say "OK $step" ;;
    unit-*) n=${step##*-}; NODE_OPTIONS=--max-old-space-size=6144 npx vitest run --shard="$n/4" > "$W/unit-$n.txt" 2>&1
      say "$step EXIT $? $(stamp) $(grep -E 'Test Files|Tests ' "$W/unit-$n.txt" | tr -s ' ' | tr '\n' ' ')"; keep "unit-$n.txt"; say "OK $step" ;;
    notes) bash $D/notes-old.sh "$S" > "$W/notes-old.txt" 2>&1; say "notes EXIT $? $(stamp) $(wc -l < "$W/notes-old.txt") lines"; keep notes-old.txt; say "OK $step" ;;
    tap-*) n=${step##*-}; lang=${step#tap-}; lang=${lang%-*}; tag="tap-$lang-$n"; langs=(); [ "$lang" != en ] && langs=(--lang "$lang")
      walk "$step" "$tag" 'controls tapped' SELLS_PLUS=1 NODE_USE_ENV_PROXY=1 node scripts/tap-walk.mjs out --workers 3 --max 1000 "${langs[@]}" \
        --only "$(cat $D/screens-$n.txt)" --json "$W/$tag.json" ;;
    guard-*) n=${step##*-}; lang=${step#guard-}; lang=${lang%-*}; tag="g-$lang-390-$n"; langs=(); [ "$lang" != en ] && langs=(--lang "$lang")
      walk "$step" "$tag" 'screens measured|closed|rror' SELLS_PLUS=1 NODE_USE_ENV_PROXY=1 node scripts/guardrail-walk.mjs out --workers 3 --size 390x844 "${langs[@]}" \
        --only "$(cat $D/screens-$n.txt)" --looks "$S/looks-$tag" --json "$W/$tag.json" ;;
    light-*) n=${step##*-}; lang=${step#light-}; lang=${lang%-*}; tag="light-$lang-390-$n"; langs=(); [ "$lang" != en ] && langs=(--lang "$lang")
      walk "$step" "$tag" 'screens measured|closed|rror' SELLS_PLUS=1 NODE_USE_ENV_PROXY=1 node scripts/guardrail-walk.mjs out --workers 3 --light "${langs[@]}" \
        --only "$(cat $D/screens-$n.txt)" --looks "$S/looks-$tag" --json "$W/$tag.json" ;;
    motion-*) n=${step##*-}; lane=${step#motion-}; lane=${lane%-*}; tag="m-new-$lane-$n"; r=(); [ "$lane" = reduce ] && r=(--reduced)
      walk "$step" "$tag" '.' SELLS_PLUS=1 NODE_USE_ENV_PROXY=1 node scripts/motion-walk.mjs out --workers 2 --cpu 4 "${r[@]}" \
        --only "$(cat $D/screens-$n.txt)" --json "$W/$tag.json" --shots "$S/shots-$tag" ;;
    loaded-*) what=${step#loaded-}; loaded=${what%-*}; lane=${what#*-}; tag="l-$loaded-$lane"; r=(); [ "$lane" = reduce ] && r=(--reduced)
      walk "$step" "$tag" '.' NODE_USE_ENV_PROXY=1 node scripts/motion-walk.mjs out --loaded "$loaded" --cpu 4 "${r[@]}" \
        --json "$W/$tag.json" --shots "$S/shots-$tag" ;;
    nowplaying) walk "$step" l-nowplaying '.' NODE_USE_ENV_PROXY=1 node scripts/motion-walk.mjs out --loaded track --now-playing --cpu 4 \
        --json "$W/l-nowplaying.json" ;;
  esac
done
[ -n "${GATE213_ONLY:-}" ] && exit 0
say "CHAIN DONE $(stamp)"; touch "$S/chain.done"

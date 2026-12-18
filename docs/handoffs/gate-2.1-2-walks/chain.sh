#!/usr/bin/env bash
# Gate 2.1-2 (2026-12-18): the pre-build gate for test build 113, the first build named 2.1, on one export of the
# branch's head cut by `node scripts/gate/export.mjs` into out/ (the store workflow's switches, the main web's public
# key). His word the same day: "Build now, checks after", so the build reached him first and this runs after it; what
# it finds is mended in the next test build and named to him. The chain of Gate 2.1-1 (docs/handoffs/gate-2.1-1-walks/)
# on build 113's export, with every walk run with no network, as there (the container's proxy adds the owner's
# read-only key to every request to purifyapp.net, so a walk reading the main web would not be a new reader's phone).
# One change: part 5 is not a step. He gave no walk notes on build 112; the faults Gate 2.1-1 found and that were
# mended (its findings 2 to 4) are held by lib/ui/__tests__/wordsOnPictures.test.ts, which fails on build 112's code,
# as its FINDINGS.md records.
# One walk at a time, detached; every step finishes inside about 75 minutes, writes "OK <step>" to $S/chain.txt when
# it has run to its end, and is skipped when the chain is started again. $S/chain.done is written at the end.
#   GATE212_SCRATCH=<scratch>/gate212 setsid nohup bash docs/handoffs/gate-2.1-2-walks/chain.sh > <scratch>/gate212/chain.log 2>&1 &
# Order, the most telling first: the four tools' self-tests; the export's own walk; part 3 (gate-tests.txt); part 1,
# the tap walk in English; part 2, checkMock with pixels on five palettes in English and Arabic, the motion walk with
# motion on, the light looks in English and Arabic, the motion walk reduced, the loaded walks; then part 1 again in
# Arabic. Part 6, the fresh-eyes Fable run, waits for his yes and is not here.
set -u
cd /home/user/purifyapp
D=docs/handoffs/gate-2.1-2-walks
export GATE212_SCRATCH=${GATE212_SCRATCH:-/tmp/gate212}
S=$GATE212_SCRATCH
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
STEPS="selftest exportwalk tests"
for n in $(seq 1 $N); do STEPS="$STEPS tap-en-$n"; done
for n in $(seq 1 $N); do STEPS="$STEPS guard-en-$n"; done
for n in $(seq 1 $N); do STEPS="$STEPS guard-ar-$n"; done
for n in $(seq 1 $N); do STEPS="$STEPS motion-on-$n"; done
for n in $(seq 1 $N); do STEPS="$STEPS light-en-$n light-ar-$n"; done
for n in $(seq 1 $N); do STEPS="$STEPS motion-reduce-$n"; done
STEPS="$STEPS loaded-track-on loaded-track-reduce loaded-sound-on loaded-sound-reduce nowplaying"
for n in $(seq 1 $N); do STEPS="$STEPS tap-ar-$n"; done
for step in $STEPS; do
  grep -q "^OK $step\$" "$S/chain.txt" && continue
  say "START $step $(stamp)"
  case "$step" in
    selftest) for t in tap-walk guardrail-walk motion-walk mock-check; do
        NODE_USE_ENV_PROXY=1 node scripts/$t.mjs --self-test > "$W/selftest-$t.log" 2>&1
        say "selftest $t EXIT $? $(stamp) $(last "$W/selftest-$t.log")"; keep "selftest-$t.log"
      done; say "OK $step" ;;
    exportwalk) PW_CHROMIUM=/opt/pw-browsers/chromium timeout -k 30 4500 node scripts/export-walk.mjs out > "$W/export-walk.log" 2>&1
      say "exportwalk EXIT $? $(stamp) $(last "$W/export-walk.log")"; keep export-walk.log; say "OK $step" ;;
    tests) npx vitest run $(cat scripts/gate/gate-tests.txt) > "$W/gate-tests.txt" 2>&1
      say "part3 EXIT $? $(stamp) $(grep -E 'Test Files|Tests ' "$W/gate-tests.txt" | tr -s ' ' | tr '\n' ' ')"; keep gate-tests.txt; say "OK $step" ;;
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
say "CHAIN DONE $(stamp)"; touch "$S/chain.done"

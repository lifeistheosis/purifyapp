#!/usr/bin/env bash
# Gate 2.1-2, after the chain (2026-12-18): what the chain could not measure, walked once its last step is done.
# - The light looks, all 16 runs again: none of the chain's light steps ran. The walk asked for exactly seven light
#   looks, and the registry has had eight since the season's look, 2026 Christmas (2.0). Mended in
#   scripts/guardrail-walk.mjs: the families' seven are still asked for, and the season's is walked with them, named.
# - A sound playing alone, both lanes again: the walk tapped the sleep timer's folded, inert "15 min", so no sound began
#   and the foot showed nothing. Mended in scripts/motion-walk.mjs: it aims at a sound's own tile.
# - Walked again alone, three times each, as Gate 2.0 did with the same kinds: the shop's Explore with motion reduced
#   (three screens, "something drawn for 2 frames and gone"), and Theology's Repentance and Confession with motion on
#   (one blank frame held for 217ms).
# It waits for $S/chain.done, takes the two sound steps' "OK" out of $S/chain.txt, and runs the chain again, which walks
# only the steps not OK (the 16 light steps and the two sound steps); then the rechecks. Results are copied into this
# folder as the chain copies its own; $S/after.done is written at the end.
#   GATE212_SCRATCH=<scratch>/gate212 setsid nohup bash docs/handoffs/gate-2.1-2-walks/after.sh > <scratch>/gate212/after.log 2>&1 &
set -u
cd /home/user/purifyapp
D=docs/handoffs/gate-2.1-2-walks
export GATE212_SCRATCH=${GATE212_SCRATCH:-/tmp/gate212}
S=$GATE212_SCRATCH
W=$S/w
stamp() { date -u +%H:%M:%S; }
say() { echo "$*" >> "$S/chain.txt"; }
until [ -f "$S/chain.done" ]; do sleep 60; done
say "AFTER START $(stamp)"
sed -i -e '/^OK loaded-sound-on$/d' -e '/^OK loaded-sound-reduce$/d' "$S/chain.txt"
rm -f "$S/chain.done"
bash "$D/chain.sh"
recheck() { local tag=$1; shift
  timeout -k 30 1800 env "$@" --json "$W/$tag.json" --shots "$S/shots-$tag" > "$W/$tag.log" 2>&1; local e=$?
  say "$tag EXIT $e $(stamp) $(grep -E 'screens walked' "$W/$tag.log" | tail -1 | cut -c1-160)"
  if [ -f "$W/$tag.json" ]; then gzip -f "$W/$tag.json"; cp "$W/$tag.json.gz" "$W/$tag.log" "$D/"; fi; }
for n in 1 2 3; do
  recheck "recheck-explore-reduce-$n" SELLS_PLUS=1 NODE_USE_ENV_PROXY=1 node scripts/motion-walk.mjs out --workers 1 --cpu 4 --reduced \
    --only /shop/ambassador/,/shop/orders/detail/,/shop/sell/application/ --controls 'Explore'
done
for n in 1 2 3; do
  recheck "recheck-theology-on-$n" SELLS_PLUS=1 NODE_USE_ENV_PROXY=1 node scripts/motion-walk.mjs out --workers 1 --cpu 4 \
    --only /theology/baptism-and-chrismation/ --controls 'Repentance and Confession'
done
say "AFTER DONE $(stamp)"; touch "$S/after.done"

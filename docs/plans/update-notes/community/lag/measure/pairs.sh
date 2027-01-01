#!/usr/bin/env bash
# Two builds of the app timed in turn, round by round, so that a machine that slows down slows both.
#   pairs.sh <the before's export> <the after's export> <folder for the figures> [rounds of a first opening] [rounds of a second]
cd "$(dirname "$0")"; B="$1"; A="$2"; L="$3"; mkdir -p "$L"; rm -f "$L"/first-*.jsonl "$L"/again-*.jsonl
run() { APP_OUT="$1" OUT="$L/$2.jsonl" TIMES=1 timeout 100 node community.mjs today > /dev/null 2>> "$L/errors.txt"; }
for _ in $(seq 1 "${4:-4}"); do run "$B" first-before; run "$A" first-after; done
for _ in $(seq 1 "${5:-6}"); do AGAIN=1 ONLY=none run "$B" again-before; AGAIN=1 ONLY=none run "$A" again-after; done
python3 pairs.py "$L"

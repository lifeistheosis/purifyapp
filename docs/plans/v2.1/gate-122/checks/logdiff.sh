#!/usr/bin/env bash
# logdiff.sh <run> <older run> [walk...] : each walk's log beside the older run's, numbers left out, as sets of lines: what is said now that was not, and what is said no more
A=/home/user/runs/$1; B=/home/user/runs/$2; shift 2; L="$*"; [ -z "$L" ] && L=$(ls $A)
n() { sed -E 's/\x1b\[[0-9;]*m//g; s/[0-9]+(\.[0-9]+)?/#/g; s/\s+$//' "$@" | sort | uniq; }
for w in $L; do [ -d $B/$w ] || { echo "== $w: not in the older run"; continue; }; f=$(ls $A/$w/*.log $A/$w/*.txt 2>/dev/null | grep -v chain-); g=$(ls $B/$w/*.log $B/$w/*.txt 2>/dev/null | grep -v chain-); d=$(diff <(n $g) <(n $f) | grep '^[<>]'); echo "== $w: $(echo "$d" | grep -c '^>') new, $(echo "$d" | grep -c '^<') gone; $(tail -1 $A/$w/chain-*.txt)"; echo "$d" | cut -c1-${W:-260} | head -${N:-12}; done

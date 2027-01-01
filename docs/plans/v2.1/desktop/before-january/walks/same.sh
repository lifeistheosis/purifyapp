#!/bin/bash
# Two folders of the same cards, picture by picture: how many differ, and by how many pixels.   same.sh <folder> <folder>
a=$1; b=$2; n=0; d=0
for f in $a/[0-9][0-9].png; do g=$b/$(basename $f); n=$((n+1)); [ -f $g ] || { echo "  NO  $(basename $f) is missing"; d=$((d+1)); continue; }
  r=$(compare -metric AE $f $g null: 2>&1 | cut -d' ' -f1); [ "$r" = "0" ] || { echo "  differs $(basename $f): $r pixels, $(identify -format '%wx%h' $f) and $(identify -format '%wx%h' $g)"; d=$((d+1)); }; done
echo "$(basename $a): $n cards, $d differ"

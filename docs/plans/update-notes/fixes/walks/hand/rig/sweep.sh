#!/bin/bash
# every face, 21 languages, 14 sizes, two letter sizes, three made-up readers' counts
cd /home/user/purifyapp; N="node --experimental-strip-types --no-warnings --import ./scripts/lib/register-alias.mjs"; C=docs/plans/update-notes/test-builds/checks-126/widgets
ALL=ar,bg,de,el,en,es,fil,fr,hu,id,it,ka,ne,pl,pt,ro,ru,sr,tr,uk,ur
Z=110x110,110x250,120x300,140x190,150x230,155x330,160x160,200x250,240x260,250x110,250x200,300x230,336x160,340x340
for D in ${DAYS:-2027-12-21 2027-01-20}; do for L in 1 1.3; do $N /home/user/rig/tools/langs.mjs /home/user/rig/w.json $ALL $L $D $Z; bash $C/probe.sh /home/user/rig/w.json /home/user/rig/out/w "$D 09:30:00" > /home/user/rig/w$L-$D.txt; echo "$L $D: $(tail -1 /home/user/rig/w$L-$D.txt)"; grep -B1 PROBE /home/user/rig/w$L-$D.txt | head -12; done; done

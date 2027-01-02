cd /home/user/purifyapp; export TZ=America/New_York
L="node --experimental-strip-types --no-warnings --import ./scripts/lib/register-alias.mjs docs/plans/update-notes/fixes/walks/widgets/iphone/look.mjs"
for l in ar bg de el en es fil fr hu id it ka ne pl pt ro ru sr tr uk ur; do for k in 1 1.3; do echo "== $l $k"; $L "$l-$k" "2027-01-17 09:30:00" all x,X,s,m,l,S,M,L 8 locale=$l letters=$k | grep -v "^("; done; done
for d in "2027-01-06 19:00:00" "2027-01-20 12:00:00" "2027-02-02 05:00:00" "2027-03-25 18:00:00" "2027-05-02 09:00:00" "2027-08-29 09:00:00"; do for l in en ru de ar; do echo "== $d $l"; $L "d" "$d" today,verse,countdown,mosaic x,s,m,l 8 locale=$l | grep -v "^("; done; done; echo DONE

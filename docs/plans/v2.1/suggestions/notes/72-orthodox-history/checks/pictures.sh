#!/bin/bash
# pictures.sh <port> <outDir>   the README's pictures of the four pages taken again, at the same places and under the same names: is the build what he said yes to?
H="$(cd "$(dirname "$0")" && pwd)"; P=$1; O=$2; T=$O/screens; mkdir -p $T || exit 1
A=/history/apostolic-succession; C=$A/constantinople
node $H/shots.mjs $P $T "ov1=desk:$A:0" "ovp1=phone:$A:0" "ovp2=phone:$A:760" "ovp3=phone:$A:1540" "ovp4=phone:$A:end" "ma1=desk:$C/jeremias-ii:0" "map1=phone:$C/jeremias-ii:0" "map2=phone:$C/jeremias-ii:620" "ne1=phone:$C/nestorius:0" &
node $H/shots.mjs $P $T "fr1=desk:/history:0" "fr2=desk:/history:820" "frp1=phone:/history:0" "frp2=phone:/history:830" "frp3=phone:/history:1770" "frp4=phone:/history:end" &
node $H/shots.mjs $P $T "li1=desk:$C:0" "li2=desk:$C:#gregory-the-theologian:-108" "li3=desk:$C:.line-promise:-600" "lip1=phone:$C:0" "lip2=phone:$C:700" "lip3=phone:$C:#metrophanes-i:-96" "lip4=phone:$C:#nikiforos-i:-96" &
wait
S="node $H/../../strip.mjs"
$S $O/over-phone.jpg 1.5 "$T/ovp1.png|The first screen" "$T/ovp2.png|A screen down" "$T/ovp3.png|And another" "$T/ovp4.png|Its end"
$S $O/front-phone.jpg 1.5 "$T/frp1.png|The first screen" "$T/frp2.png|A screen down" "$T/frp3.png|And another" "$T/frp4.png|Its end"
$S $O/line-phone.jpg 1.5 "$T/lip1.png|The first screen" "$T/lip2.png|A screen down" "$T/lip3.png|From the year 306" "$T/lip4.png|From the year 806"
$S $O/man-phone.jpg 1.5 "$T/map1.png|Jeremias II, the first screen" "$T/map2.png|A screen down" "$T/ne1.png|Nestorius, condemned in 431"
node -e 'const sharp=require(process.cwd()+"/node_modules/sharp"),[t,o]=process.argv.slice(1);
for(const [n,i] of Object.entries({"over-computer":"ov1","front-computer":"fr1","front-computer-2":"fr2","line-computer":"li1","line-computer-middle":"li2","line-computer-end":"li3","man-computer":"ma1"}))
sharp(`${t}/${i}.png`).resize(2160).jpeg({quality:86,mozjpeg:true}).toFile(`${o}/${n}.jpg`)' $T $O

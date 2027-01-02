#!/bin/bash
# probe.sh <job.json> <out dir> "<date time>": draws a list with the probe's pen and prints, for each shot, what was cut, left the card or ran together
R=${RIG:-/home/user/rig}; J=$(realpath $1); cd $R
faketime "$3" java -Xmx2g -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -Drobolectric.offline=true -Drobolectric.usePreinstrumentedJars=false -Drobolectric.dependency.dir=$R/sdk -Drig.job=$J -Drig.out=$2 \
  --add-opens=java.base/java.lang=ALL-UNNAMED --add-opens=java.base/java.util=ALL-UNNAMED --add-opens=java.base/java.nio=ALL-UNNAMED \
  -cp "cls-probe:cls:lib/*:sdk/android-all-16-robolectric-13921718.jar" org.junit.runner.JUnitCore net.purifyapp.purify.widget.Rig 2>&1 | grep "PROBE\|SHOT\|Exception\|FAIL" | awk '/PROBE|Exception|FAIL/{p=p"\n    "$0} /SHOT/{n++; if(p!=""){k++; print $2 $3 p}; p=""} END{print n" shots, "k+0" with something"}'

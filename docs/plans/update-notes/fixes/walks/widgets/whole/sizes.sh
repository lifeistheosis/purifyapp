#!/bin/bash
# sizes.sh <job.json> <out dir> "<date time>" > lines: every word of every drawing and its size
R=${RIG:-/home/user/rig}; J=$(realpath $1); cd $R
faketime "$3" java -Xmx2g -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -Drobolectric.offline=true -Drobolectric.usePreinstrumentedJars=false -Drobolectric.dependency.dir=$R/sdk -Drig.job=$J -Drig.out=$2 \
  --add-opens=java.base/java.lang=ALL-UNNAMED --add-opens=java.base/java.util=ALL-UNNAMED --add-opens=java.base/java.nio=ALL-UNNAMED \
  -cp "cls-probe:cls:lib/*:sdk/android-all-16-robolectric-13921718.jar" org.junit.runner.JUnitCore net.purifyapp.purify.widget.Rig 2>&1 | grep "SIZE\|SHOT\|PROBE\|Exception\|FAIL"

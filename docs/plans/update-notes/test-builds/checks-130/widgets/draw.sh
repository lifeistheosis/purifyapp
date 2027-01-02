#!/bin/bash
# draw.sh <job.json> <out dir> ["2027-01-04 09:30:00"]
R=${RIG:-/home/user/rig}; J=$(realpath $1); cd $R
T=(); [ -n "$3" ] && T=(faketime "$3")
"${T[@]}" java -Xmx2g -Drobolectric.offline=true -Drobolectric.usePreinstrumentedJars=false -Drobolectric.dependency.dir=$R/sdk -Drig.job=$J -Drig.out=$2 \
  --add-opens=java.base/java.lang=ALL-UNNAMED --add-opens=java.base/java.util=ALL-UNNAMED --add-opens=java.base/java.nio=ALL-UNNAMED \
  -cp "cls:lib/*:sdk/android-all-16-robolectric-13921718.jar" org.junit.runner.JUnitCore net.purifyapp.purify.widget.${RUN:-Rig} 2>&1 | grep -v "Picked up\|^WARNING"

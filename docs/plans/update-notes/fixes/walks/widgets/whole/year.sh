#!/bin/bash
# year.sh <name>: $RIG/<name>.json (checks-126/widgets/days.mjs writes it) on every day of the table; every word of every drawing into $RIG/out/<name>.year.txt
R=${RIG:-/home/user/rig}; cd $R; C=$R/clock-$1; echo "@2027-01-01 09:30:00" > $C; L=$(ls /usr/lib/*/faketime/libfaketimeMT.so.1 | head -1)
LD_PRELOAD=$L FAKETIME_TIMESTAMP_FILE=$C FAKETIME_NO_CACHE=1 DONT_FAKE_MONOTONIC=1 FAKETIME_DONT_FAKE_MONOTONIC=1 java -Xmx2g -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -Drobolectric.offline=true -Drobolectric.usePreinstrumentedJars=false -Drobolectric.dependency.dir=$R/sdk -Drig.job=$R/$1.json -Drig.clock=$C \
  --add-opens=java.base/java.lang=ALL-UNNAMED --add-opens=java.base/java.util=ALL-UNNAMED --add-opens=java.base/java.nio=ALL-UNNAMED \
  -cp "cls-probe:cls:lib/*:sdk/android-all-16-robolectric-13921718.jar" org.junit.runner.JUnitCore net.purifyapp.purify.widget.Days 2>&1 | grep "PROBE\|SHOT\|SIZE\|DREW\|Exception\|FAIL" > $R/out/$1.year.txt; tail -1 $R/out/$1.year.txt

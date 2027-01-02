#!/bin/bash
# days.sh <name> : runs /home/user/rig/<name>.json through Days with a clock of its own; prints what the probe says, by day
R=${RIG:-/home/user/rig}; cd $R; C=$R/clock-$1; echo "@2027-01-01 09:30:00" > $C; L=$(ls /usr/lib/*/faketime/libfaketimeMT.so.1 | head -1)
LD_PRELOAD=$L FAKETIME_TIMESTAMP_FILE=$C FAKETIME_NO_CACHE=1 DONT_FAKE_MONOTONIC=1 FAKETIME_DONT_FAKE_MONOTONIC=1 java -Xmx2g -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -Drobolectric.offline=true -Drobolectric.usePreinstrumentedJars=false -Drobolectric.dependency.dir=$R/sdk -Drig.job=$R/$1.json -Drig.clock=$C \
  --add-opens=java.base/java.lang=ALL-UNNAMED --add-opens=java.base/java.util=ALL-UNNAMED --add-opens=java.base/java.nio=ALL-UNNAMED \
  -cp "cls-probe:cls:lib/*:sdk/android-all-16-robolectric-13921718.jar" org.junit.runner.JUnitCore net.purifyapp.purify.widget.Days 2>&1 | grep "PROBE\|SHOT\|DREW\|Exception\|FAIL\|at net" | awk '/PROBE|Exception|FAIL|at net/{p=p" ## "$0} /SHOT/{n++; if(p!=""){k++; print $2, $3 p}; p=""} /DREW/{print} END{if(p!="")print p; print n" shots, "k+0" with something"}'

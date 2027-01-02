#!/bin/bash
# fetch.sh: once for a machine, about 550 MB. Everything comes from Maven Central and Google's Maven; no Android SDK is installed.
# Needs: java 17 or later with javac, mvn, faketime, python3 with Pillow.
set -e
RIG=${RIG:-/home/user/rig}; mkdir -p $RIG/{dl,lib,sdk,deps}; cd $RIG
C=https://repo.maven.apache.org/maven2; G=https://dl.google.com/dl/android/maven2
cat > deps/pom.xml <<X
<project><modelVersion>4.0.0</modelVersion><groupId>rig</groupId><artifactId>rig</artifactId><version>1</version>
<repositories><repository><id>google</id><url>$G</url></repository></repositories>
<dependencies>
<dependency><groupId>org.robolectric</groupId><artifactId>robolectric</artifactId><version>4.16</version></dependency>
<dependency><groupId>junit</groupId><artifactId>junit</artifactId><version>4.13.2</version></dependency>
</dependencies></project>
X
mvn -q -f deps/pom.xml dependency:copy-dependencies -DoutputDirectory=$RIG/lib
get() { [ -s "$2" ] || curl -fsS --retry 5 -o "$2" "$1"; }
V=16-robolectric-13921718
get $C/org/robolectric/android-all/$V/android-all-$V.jar sdk/android-all-$V.jar
get $C/org/robolectric/android-all-instrumented/$V-i7/android-all-instrumented-$V-i7.jar sdk/android-all-instrumented-$V-i7.jar
get $C/org/robolectric/android-all-instrumented/8.0.0_r4-robolectric-r1-i7/android-all-instrumented-8.0.0_r4-robolectric-r1-i7.jar sdk/android-all-instrumented-8.0.0_r4-robolectric-r1-i7.jar
get $G/com/android/tools/build/aapt2/8.13.2-14304508/aapt2-8.13.2-14304508-linux.jar dl/aapt2.jar
unzip -o -q dl/aapt2.jar aapt2 -d dl && chmod +x dl/aapt2
for x in androidx/collection/collection-jvm/1.4.2/collection-jvm-1.4.2.jar androidx/annotation/annotation-jvm/1.9.1/annotation-jvm-1.9.1.jar \
  androidx/concurrent/concurrent-futures/1.1.0/concurrent-futures-1.1.0.jar androidx/lifecycle/lifecycle-common/2.6.2/lifecycle-common-2.6.2.jar; do get $G/$x lib/$(basename $x); done
for x in androidx/core/core/1.16.0/core-1.16.0.aar androidx/test/monitor/1.7.2/monitor-1.7.2.aar androidx/tracing/tracing/1.1.0/tracing-1.1.0.aar; do
  n=$(basename $x .aar); get $G/$x dl/$n.aar; unzip -p dl/$n.aar classes.jar > lib/$n.jar; done
echo "ready in $RIG"

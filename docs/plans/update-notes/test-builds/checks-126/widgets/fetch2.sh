set -e
RIG=/home/user/rig; cd $RIG; G=https://dl.google.com/dl/android/maven2
get() { [ -s "$2" ] || curl -fsS --retry 3 -o "$2" "$1"; }
get $G/com/android/tools/build/aapt2/8.13.2-14304508/aapt2-8.13.2-14304508-linux.jar dl/aapt2.jar
unzip -o -q dl/aapt2.jar aapt2 -d dl && chmod +x dl/aapt2
for x in androidx/collection/collection-jvm/1.4.2/collection-jvm-1.4.2.jar androidx/annotation/annotation-jvm/1.9.1/annotation-jvm-1.9.1.jar \
  androidx/concurrent/concurrent-futures/1.1.0/concurrent-futures-1.1.0.jar androidx/lifecycle/lifecycle-common/2.6.2/lifecycle-common-2.6.2.jar; do get $G/$x lib/$(basename $x); done
for x in androidx/core/core/1.16.0/core-1.16.0.aar androidx/test/monitor/1.7.2/monitor-1.7.2.aar androidx/tracing/tracing/1.1.0/tracing-1.1.0.aar; do
  n=$(basename $x .aar); get $G/$x dl/$n.aar; unzip -p dl/$n.aar classes.jar > lib/$n.jar; done
echo "ready in $RIG"

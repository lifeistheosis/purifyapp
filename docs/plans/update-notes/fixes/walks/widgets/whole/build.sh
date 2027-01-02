#!/bin/bash
# build.sh: after ../build.sh. The pen that says each word it puts down and its size, with the checker's probe in it (test-builds/checks-126/widgets), into $RIG/cls-probe
set -e; R=${RIG:-/home/user/rig}; T=$(cd "$(dirname "$0")/../../../../../../.." && pwd); rm -rf $R/cls-probe $R/src-probe; mkdir -p $R/cls-probe $R/src-probe
W=$T/android/app/src/main/java/net/purifyapp/purify/widget
python3 - $W/WidgetPen.java $R/src-probe/WidgetPen.java <<'P'
import sys
s=open(sys.argv[1]).read()
a='void put(Words words, float start, float top) {\n'; assert a in s
s=s.replace(a,a+'        Probe.put(this, words, start, top);\n        System.out.println("SIZE " + words.size + "\\t" + (words.layout.getPaint().getLetterSpacing() != 0 || words.layout.getPaint().getTypeface().getWeight() >= 600 ? "S" : "R") + "\\t" + words.layout.getText().toString().replace((char) 10, (char) 47));\n')
b='void middle(String text, float size, int weight, int color, float x, float baseline) {\n'; assert b in s
s=s.replace(b,b+'        Probe.middle(this, text, size, weight, x, baseline);\n        System.out.println("SIZE " + size + "\\t" + (weight >= 600 ? "S" : "R") + "\\t" + text);\n')
open(sys.argv[2],'w').write(s)
P
cp $T/docs/plans/update-notes/test-builds/checks-126/widgets/Probe.java $T/docs/plans/update-notes/test-builds/checks-126/widgets/Days.java $R/src-probe/
cd $R; javac -nowarn -d cls-probe -cp "cls:sdk/android-all-16-robolectric-13921718.jar:lib/*" src-probe/*.java 2>&1 | grep -v "Picked up\|^Note" || true

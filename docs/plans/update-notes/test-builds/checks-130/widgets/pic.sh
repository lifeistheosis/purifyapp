#!/bin/bash
# pic.sh <job name> "<date time>" <columns> [most px wide] : draws $RIG/<name>.json and lays it on one sheet under /home/user/chk/pics/n9/w-<name>.png
R=/home/user/rig; H=/home/user/wg130; rm -rf "$R/out/$1"; bash $H/draw.sh $R/$1.json $R/out/$1 "$2" | grep -v "^SHOT\|^\.SHOT\|^$\|^Time\|^JUnit\|^OK"; python3 $H/sheet.py $R/out/$1 $R/out/$1.png $3; python3 -c "
from PIL import Image
i=Image.open('$R/out/$1.png'); k=min(1,${4:-1900}/i.width); i.resize((int(i.width*k),int(i.height*k)),Image.LANCZOS).save('/home/user/chk/pics/n9/w-$1.png'); print(i.size)"

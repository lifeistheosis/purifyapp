#!/bin/bash
# Fetches Android's finished build from the release page and says what it is.   bash read.sh <number wanted>
S=/tmp/claude-0/s/087708310585/scratchpad; D=$S/build-122; N=$1; cd $D
B=https://github.com/lifeistheosis/purifyapp/releases/download/android-release
curl -sSL --max-time 170 -o app-release.apk "$B/app-release.apk?n=$N" & curl -sSL --max-time 170 -o app-release.aab "$B/app-release.aab?n=$N" & wait
ls -la *.apk *.aab
( python3 -I $S/apkread.py app-release.apk --whole > apk.txt 2>&1 ) & 
( python3 -I - > aab.txt 2>&1 <<'P'
import zipfile, json, hashlib
f='app-release.aab'; z=zipfile.ZipFile(f); print('bundle whole:', z.testzip() is None, '| files', len(z.namelist()), '| bytes', len(open(f,'rb').read()), '| sha256', hashlib.sha256(open(f,'rb').read()).hexdigest())
for n in z.namelist():
    if n.endswith('r8.json'):
        d=json.loads(z.read(n)); print(n); print(json.dumps(d)[:1800])
dex=[n for n in z.namelist() if n.endswith('.dex')]; print('dex', dex)
print('EdgeToEdge keeps its name:', any(b'Landroidx/activity/EdgeToEdge;' in z.read(n) for n in dex))
print('signed:', [n for n in z.namelist() if n.startswith('META-INF/') and n.endswith(('.RSA','.SF'))])
P
) &
wait; cat apk.txt aab.txt

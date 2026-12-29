#!/usr/bin/env python3
"""manifest.py <AndroidManifest.xml of an apk> : reads the packed manifest of an Android app: number, version, the rights it asks for, the oldest and the aimed-at Android, the doors other apps may open."""
import struct, sys
b = open(sys.argv[1], 'rb').read(); u16 = lambda o: struct.unpack_from('<H', b, o)[0]; u32 = lambda o: struct.unpack_from('<I', b, o)[0]
p = 8; S = []; R = []; stack = []; out = []
def pool(o):
    n, flags, start = u32(o + 8), u32(o + 16), u32(o + 20); utf = flags & 256; r = []
    for i in range(n):
        q = o + start + u32(o + 28 + 4 * i)
        if utf:
            q += 2 if b[q] & 128 else 1; L = b[q]; q += 1
            if L & 128: L = ((L & 127) << 8) | b[q]; q += 1
            r.append(b[q:q + L].decode('utf-8', 'replace'))
        else:
            L = u16(q); q += 2
            if L & 0x8000: L = ((L & 0x7fff) << 16) | u16(q); q += 2
            r.append(b[q:q + 2 * L].decode('utf-16le', 'replace'))
    return r
while p < len(b):
    t, hs, size = u16(p), u16(p + 2), u32(p + 4)
    if t == 1: S = pool(p)
    elif t == 0x180: R = [u32(p + 8 + 4 * i) for i in range((size - 8) // 4)]
    elif t == 0x102:
        name = S[u32(p + 20)]; n = u16(p + 28); a = {}
        for i in range(n):
            o = p + 36 + 20 * i; k = S[u32(o + 4)] or hex(R[u32(o + 4)]); raw = u32(o + 8); ty = b[o + 15]; v = u32(o + 16); a[k] = S[raw] if raw != 0xffffffff else (S[v] if ty == 3 else bool(v) if ty == 18 else v)
        out.append((len(stack), name, a)); stack.append(name)
    elif t == 0x103: stack.pop()
    p += size
m = next(a for _, n, a in out if n == 'manifest'); print('package', m.get('package'), '| number', m.get('versionCode'), '| version', m.get('versionName')); s = next(a for _, n, a in out if n == 'uses-sdk'); print('oldest Android', s.get('minSdkVersion'), '| aimed at', s.get('targetSdkVersion'))
perms = sorted(a.get('name') for _, n, a in out if n == 'uses-permission'); print(len(perms), 'rights asked:'); [print('  ', x) for x in perms]
app = next(a for _, n, a in out if n == 'application'); print('debuggable', app.get('debuggable', False), '| allowBackup', app.get('allowBackup'), '| cleartext', app.get('usesCleartextTraffic', 'not said')); print('open to other apps:', [f"{n} {a.get('name')}" for _, n, a in out if n in ('activity', 'service', 'receiver', 'provider') and a.get('exported') is True])

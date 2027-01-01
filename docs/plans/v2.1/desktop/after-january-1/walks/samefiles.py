# samefiles.py <tree now> <tree before> : every file the two builds made under .next/server/app held against each other.
# What a build names by itself is evened first: a part's file name, its module numbers, the build's id. What is left is a page's own words, pictures, links and data.
import sys, os, re, hashlib, json, collections
from concurrent.futures import ProcessPoolExecutor

now, was = sys.argv[1:3]
ROOT = '.next/server/app'


def build_id(t):
    return open(os.path.join(t, '.next/BUILD_ID')).read().strip()


IDS = (build_id(now), build_id(was))
CHUNK = re.compile(r'/?_next/static/(?:chunks|css|media)/[A-Za-z0-9_\-.~/%()\[\]]+?\.(js|css|woff2?|avif|webp|png|jpg|jpeg|svg)')
# A flight row that loads a part: 5:I[12345,["/_next/static/chunks/x.js",...],"Name"]
MODS = re.compile(r'I\[(?:\d+|\\?"[^"\\]*\\?")\s*,\s*\[[^\]]*\]')
SCRIPT = re.compile(r'<script[^>]*src="[^"]*"[^>]*>\s*</script>')
LINK = re.compile(r'<link[^>]*href="[^"]*_next/static[^"]*"[^>]*/?>')


def even(raw, which):
    t = raw.decode('utf8', 'replace').replace(IDS[which], 'BUILD')
    t = MODS.sub('I[MOD', t)
    t = SCRIPT.sub('', t)
    t = LINK.sub('', t)
    t = CHUNK.sub(lambda m: 'PART.' + m.group(1), t)
    return t


def walk(t):
    root = os.path.join(t, ROOT)
    out = {}
    for d, _, fs in os.walk(root):
        for f in fs:
            p = os.path.join(d, f)
            k = os.path.relpath(p, root)
            out[k] = p
    return out


A, B = walk(now), walk(was)


def one(k):
    a, b = open(A[k], 'rb').read(), open(B[k], 'rb').read()
    if a == b:
        return k, 'bytes', None
    if k.endswith(('.js', '.nft.json', '.map')) or 'manifest' in os.path.basename(k):
        return k, 'code', None
    x, y = even(a, 0), even(b, 1)
    if x == y:
        return k, 'even', None
    i = next((i for i, (p, q) in enumerate(zip(x, y)) if p != q), min(len(x), len(y)))
    return k, 'other', (x[max(0, i - 70):i + 130], y[max(0, i - 70):i + 130])


if __name__ == '__main__':
    both = sorted(set(A) & set(B))
    print(f'files: {len(A)} now, {len(B)} before; only now {len(set(A) - set(B))}, only before {len(set(B) - set(A))}')
    print('  only now:', [k for k in sorted(set(A) - set(B)) if not k.endswith(('.js', '.map', '.json'))][:20])
    print('  only before:', [k for k in sorted(set(B) - set(A)) if not k.endswith(('.js', '.map', '.json'))][:20])
    tally = collections.Counter()
    other = {}
    with ProcessPoolExecutor(4) as ex:
        for k, how, d in ex.map(one, both, chunksize=64):
            ext = '.'.join(os.path.basename(k).split('.')[1:]) or 'none'
            tally[(ext if len(ext) < 24 else ext[-24:], how)] += 1
            if how == 'other':
                other[k] = d
    for (e, h), n in sorted(tally.items()):
        print(f'  {e:26} {h:6} {n}')
    json.dump(other, open(sys.argv[3] if len(sys.argv) > 3 else 'other.json', 'w'), ensure_ascii=False, indent=0)
    pages = sorted({re.sub(r'\.(html|rsc|meta|body)$|\.segments/.*$|\.prefetch\.rsc$', '', k) for k in other})
    print(f'other: {len(other)} files of {len(pages)} pages')
    for p in pages[:200]:
        print('   ', p)

# webtext.py <tree now> <tree before> : every page the two builds made, word for word: which pages are new or gone, and where the words, the title, the description, the address it calls its own, or what a search engine is told differ
import sys, os, re, json
now, was = (os.path.join(p, '.next/server/app') for p in sys.argv[1:3])
def pages(root):
    out = {}
    for d, _, fs in os.walk(root):
        for f in fs:
            if f.endswith('.html'): out[os.path.relpath(os.path.join(d, f), root)] = os.path.join(d, f)
    return out
def parts(p):
    h = open(p, encoding='utf8').read()
    head = {'title': (re.findall(r'<title>(.*?)</title>', h, re.S) or [''])[0], 'description': (re.findall(r'<meta name="description" content="([^"]*)"', h) or [''])[0], 'own address': (re.findall(r'<link rel="canonical" href="([^"]*)"', h) or [''])[0], 'robots': (re.findall(r'<meta name="robots" content="([^"]*)"', h) or [''])[0], 'og': '|'.join(re.findall(r'<meta property="og:[a-z_:]+" content="([^"]*)"', h)), 'told': '|'.join(sorted(re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', h, re.S)))}
    t = re.sub(r'<script[\s\S]*?</script>', ' ', h); t = re.sub(r'<style[\s\S]*?</style>', ' ', t); t = re.sub(r'<!--.*?-->', '', t, flags=re.S); links = '|'.join(re.findall(r'<a [^>]*href="([^"]*)"', t)); t = re.sub(r'<[^>]+>', ' ', t); return re.sub(r'\s+', ' ', t), head, links
a, b = pages(now), pages(was); print(f'{len(a)} pages now, {len(b)} before; new: {sorted(set(a)-set(b))[:12]}; gone: {sorted(set(b)-set(a))[:12]}'); diff = {}
for k in sorted(set(a) & set(b)):
    x, y = parts(a[k]), parts(b[k]); why = []
    if x[0] != y[0]:
        i = next((i for i, (p, q) in enumerate(zip(x[0], y[0])) if p != q), min(len(x[0]), len(y[0]))); why.append(f'words at {i} of {len(y[0])}: now "{x[0][max(0,i-30):i+70]}" before "{y[0][max(0,i-30):i+70]}"')
    for n in x[1]:
        if x[1][n] != y[1][n]: why.append(f'{n}: now "{x[1][n][:120]}" before "{y[1][n][:120]}"')
    if x[2] != y[2]: why.append('links: only now ' + str(sorted(set(x[2].split('|'))-set(y[2].split('|')))[:4]) + ' only before ' + str(sorted(set(y[2].split('|'))-set(x[2].split('|')))[:4]))
    if why: diff[k] = why
print(f'{len(set(a)&set(b))-len(diff)} the same word for word, {len(diff)} not')
for k, w in list(diff.items())[:60]: print(' ', k, '|', ' || '.join(w)[:420])
for m in ('routes-manifest.json', 'app-path-routes-manifest.json'):
    p, q = (json.load(open(os.path.join(t, '.next', m))) for t in sys.argv[1:3]); same = p == q; print(m, 'the same' if same else 'NOT the same: ' + ', '.join(k for k in set(p) | set(q) if p.get(k) != q.get(k))[:300])

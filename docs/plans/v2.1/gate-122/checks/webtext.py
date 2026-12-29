# webtext.py <port now> <port before> <tree now> <tree before> [file of more addresses, comma-separated] : every address of the sitemap (and more), asked from the two websites served here, word for word: its status, its words, title, description, own address, what a search engine is told, its links; and every data file the two builds made, byte for byte
import sys, os, re, json, hashlib, urllib.request, urllib.error, concurrent.futures as cf, collections
now, was, tn, tw = sys.argv[1:5]; A, B = f'http://localhost:{now}', f'http://localhost:{was}'
class No(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None
op = urllib.request.build_opener(urllib.request.ProxyHandler({}), No)
def get(u):
    for i in range(3):
        try:
            with op.open(urllib.request.Request(u, headers={'accept': 'text/html', 'user-agent': 'walk'}), timeout=90) as r: return r.status, r.headers.get('location'), r.read().decode('utf8', 'replace')
        except urllib.error.HTTPError as e: return e.code, e.headers.get('location'), e.read().decode('utf8', 'replace')
        except Exception as e: err = str(e)
    return 0, None, 'ERR ' + err
def parts(h, base):
    h = h.replace(base, ''); one = lambda rx: (re.findall(rx, h, re.S) or [''])[0]
    head = {'title': one(r'<title>(.*?)</title>'), 'description': one(r'<meta name="description" content="([^"]*)"'), 'own address': one(r'<link rel="canonical" href="([^"]*)"'), 'robots': one(r'<meta name="robots" content="([^"]*)"'), 'og': '|'.join(re.findall(r'<meta property="og:[a-z_:]+" content="([^"]*)"', h)), 'told': '|'.join(sorted(re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', h, re.S)))}
    t = re.sub(r'<script[\s\S]*?</script>', ' ', h); t = re.sub(r'<style[\s\S]*?</style>', ' ', t); t = re.sub(r'<!--.*?-->', '', t, flags=re.S); links = re.findall(r'<a [^>]*?href="([^"]*)"', t); pics = [re.sub(r'\?dpl=[^&"]*|&amp;dpl=[^&"]*', '', x) for x in re.findall(r'<img [^>]*?src="([^"]*)"', t)]; t = re.sub(r'<[^>]+>', ' ', t); return re.sub(r'\s+', ' ', t), head, links, pics
sm = [set(re.findall(r'<loc>\s*https?://[^/<]+([^<]*?)\s*</loc>', get(x + '/sitemap.xml')[2])) for x in (A, B)]; print(f'the sitemap: {len(sm[0])} addresses now, {len(sm[1])} before; new: {sorted(sm[0]-sm[1])[:8]}; gone: {sorted(sm[1]-sm[0])[:8]}')
P = sorted({p or '/' for p in sm[0] | sm[1]} | set(x for x in (open(sys.argv[5]).read().strip().split(',') if len(sys.argv) > 5 else []))); same = 0; codes = collections.Counter(); kinds = collections.defaultdict(list)
def one(p):
    (s1, l1, h1), (s2, l2, h2) = get(A + p), get(B + p); why = []
    if s1 != s2 or (l1 or '').replace(A, '') != (l2 or '').replace(B, ''): why.append(('status', f'now {s1} {l1 or ""} before {s2} {l2 or ""}'))
    x, y = parts(h1, A), parts(h2, B)
    if x[0] != y[0]:
        i = next((i for i, (a, b) in enumerate(zip(x[0], y[0])) if a != b), min(len(x[0]), len(y[0]))); why.append(('words', f'at {i} of {len(y[0])}: now "{x[0][max(0,i-40):i+90]}" before "{y[0][max(0,i-40):i+90]}"'))
    for n in x[1]:
        if x[1][n] != y[1][n]: why.append((n, f'now "{x[1][n][:140]}" before "{y[1][n][:140]}"'))
    if x[2] != y[2]: why.append(('links', 'only now ' + str(sorted(set(x[2])-set(y[2]))[:4]) + ' only before ' + str(sorted(set(y[2])-set(x[2]))[:4])))
    if x[3] != y[3]: why.append(('pictures', 'only now ' + str(sorted(set(x[3])-set(y[3]))[:3])[:200] + ' only before ' + str(sorted(set(y[3])-set(x[3]))[:3])[:200]))
    return p, s1, len(h1), len(h2), why
big = 0
with cf.ThreadPoolExecutor(8) as ex:
    for p, s, n1, n2, why in ex.map(one, P):
        codes[s] += 1; big = max(big, abs(n1 - n2) if not why else 0)
        if not why: same += 1
        for k, w in why: kinds[k].append((p, w))
print(f'{len(P)} addresses asked of both: {dict(codes)}; {same} the same in every word, link, picture and heading, {len(P)-same} not')
for k, v in kinds.items():
    print(f'== {k}: {len(v)}')
    for p, w in v[:40]: print('  ', p, '|', w[:420])
def files(t):
    root = os.path.join(t, '.next/server/app'); out = {}
    for d, _, fs in os.walk(root):
        for f in fs:
            if f.endswith('.body'): q = os.path.join(d, f); out[os.path.relpath(q, root)] = hashlib.sha1(open(q, 'rb').read()).hexdigest()
    return out
a, b = files(tn), files(tw); d = [k for k in set(a) & set(b) if a[k] != b[k]]; print(f'data files: {len(a)} now, {len(b)} before; new {sorted(set(a)-set(b))[:6]}, gone {sorted(set(b)-set(a))[:6]}, other bytes {len(d)}: {sorted(d)[:12]}')
for m in ('app-path-routes-manifest.json',):
    p, q = (json.load(open(os.path.join(t, '.next', m))) for t in (tn, tw)); print('the list of routes', 'the same' if p == q else 'NOT the same: ' + str([k for k in set(p) | set(q) if p.get(k) != q.get(k)][:12]))
p, q = (json.load(open(os.path.join(t, '.next/routes-manifest.json'))) for t in (tn, tw)); dk = [k for k in set(p) | set(q) if json.dumps(p.get(k), sort_keys=True) != json.dumps(q.get(k), sort_keys=True)]; print('headers, redirects and rewrites', 'the same' if not dk else f'NOT the same in {dk}')

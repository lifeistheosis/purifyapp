# drawn.py <port now> <port before> <out.json of whole.py>... : of the addresses that whole.py found different, which are DRAWN differently.
# A change of code can make the builder cut the same scripts otherwise, or the page's data come in another order: then whole.py names the page, and nothing on it changed.
import json, re, sys, urllib.request
now, was, *lists = sys.argv[1:]
op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
def get(port, p): return op.open(urllib.request.Request(f"http://localhost:{port}{p}", headers={"accept": "text/html"}), timeout=60).read().decode("utf8", "replace")
def page(t):
    t = re.sub(r"<script\b[^>]*>.*?</script>", "", t, flags=re.S); t = re.sub(r"<link[^>]*_next/static[^>]*>", "", t)
    t = re.sub(r"/_next/static/[^\"' )]+", "PART", t); t = re.sub(r'nonce="[^"]*"', "", t); return re.sub(r"localhost:\d+", "HOST", t)
paths = [r[0] for f in lists for r in json.load(open(f))]; bad = 0
for p in paths:
    a, b = get(now, p), get(was, p); x, y = page(a), page(b); sa, sb = [len(set(re.findall(r"/_next/static/[\w./~%-]+?\.js", t))) for t in (a, b)]
    if x == y: print("drawn the same", p, "· scripts", sa, "and", sb); continue
    bad += 1; i = next((i for i, (u, v) in enumerate(zip(x, y)) if u != v), min(len(x), len(y))); print("DIFFERS", p, repr(x[max(0, i - 80):i + 120]), "|", repr(y[max(0, i - 80):i + 120]))
print(len(paths), "addresses,", bad, "drawn differently")

import urllib.request, re, html, json, sys, glob, os
op=urllib.request.build_opener(urllib.request.ProxyHandler({})); BASE="http://localhost:3100"; OLD="http://localhost:3101"
L="en ar bg de el es fil fr hu id it ka ne pl pt ro ru sr tr uk ur".split()
def get(b,p,l="en"):
    r=op.open(urllib.request.Request(b+p,headers={"cookie":f"purify_locale={l}","accept-language":l}),timeout=60); return r.status, dict(r.headers), r.read().decode()
def words(h):
    m=re.search(r"<main.*?</main>",h,re.S); s=m.group(0) if m else h; s=re.sub(r"<(script|style)[^>]*>.*?</\1>"," ",s,flags=re.S); return [re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>","",x))).strip() for x in re.findall(r"<(?:p|li|h1|h2|h3|dt|dd|figcaption|blockquote)[^>]*>(.*?)</(?:p|li|h1|h2|h3|dt|dd|figcaption|blockquote)>",s,re.S)]
for l in L:
    st,_,h=get(BASE,"/about",l); _,_,o=get(OLD,"/about",l); a,b=words(h),words(o); new=[x for x in a if x not in b]; gone=[x for x in b if x not in a]; n=html.unescape(h).count("Purify Orthodox LLC"); d=re.search(r'<html[^>]*>',h).group(0)
    print(f"{l:4}{st} name {n}x dir {'rtl' if 'rtl' in d else 'ltr'} | new: {new} | gone: {gone}")
st,hd,t=get(BASE,"/llms.txt"); _,_,o=get(OLD,"/llms.txt"); import difflib
print(st,hd.get("Content-Type"),hd.get("content-type"),len(t)); print("\n".join(x for x in difflib.unified_diff(o.split("\n"),t.split("\n"),lineterm="",n=0)))

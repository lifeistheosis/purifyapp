# pics.py : every picture under public/ asked of both servers: its answer, its kind, how long it is kept, its bytes' count
import os,sys,re,json,collections,urllib.request,urllib.parse,urllib.error,concurrent.futures as cf
N,W='/home/user/next/public','/home/user/live/public'
EXT=('.png','.jpg','.jpeg','.webp','.gif','.avif','.svg','.ico')
def files(r):
    o=set()
    for d,_,fs in os.walk(r):
        for f in fs:
            if f.lower().endswith(EXT): o.add(os.path.relpath(os.path.join(d,f),r))
    return o
a,b=files(N),files(W)
class No(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*a,**k): return None
op=urllib.request.build_opener(urllib.request.ProxyHandler({}),No)
def ask(port,f):
    u=f'http://localhost:{port}/'+urllib.parse.quote(f)
    try:
        with op.open(urllib.request.Request(u,method='HEAD'),timeout=60) as r: h=r.headers; s=r.status
    except urllib.error.HTTPError as e: h=e.headers; s=e.code
    return s,h.get('cache-control'),h.get('content-type'),h.get('content-length'),h.get('location')
both=sorted(a&b)
print('pictures now',len(a),'before',len(b),'only now',sorted(a-b),'only before',sorted(b-a))
def one(f): return f,ask(3100,f),ask(3101,f)
keep=collections.Counter(); diff=[]
with cf.ThreadPoolExecutor(12) as ex:
    for f,x,y in ex.map(one,both):
        ver=bool(re.search(r'\.v\d+\.[a-z]+$',f)); ic=f.startswith('saints/icons/'); keep[('icon' if ic else 'saints' if f.startswith('saints/') else 'other','versioned' if ver else 'plain',x[0],x[1])]+=1
        if x!=y: diff.append((f,x,y))
for k,v in sorted(keep.items(),key=str): print('  ',k,v)
print('kept or answered otherwise than before:',len(diff)); 
for d in diff[:60]: print('   ',d)
odd=[f for f in both if '%' in f or ' ' in f or not f.isascii()]; print('names with a %, a space or a letter outside ASCII:',odd[:10])

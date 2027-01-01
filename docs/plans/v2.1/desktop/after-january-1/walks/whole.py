# whole.py <port now> <port before> <tree now> <tree before> <addresses file, comma-separated> <out.json> [cookie]
# Every address asked of both servers, and the WHOLE page held: every tag, its labels, alternatives, styles and the data written beside it.
# Evened first: what a build names by itself (a part's file name, module numbers, the build's id, the deployment's query) and a request's own nonce or time.
import sys,re,json,os,collections,urllib.request,urllib.error,concurrent.futures as cf
now,was,tn,tw,lst,out=sys.argv[1:7]; cookie=sys.argv[7] if len(sys.argv)>7 else ''
IDS=[open(os.path.join(t,'.next/BUILD_ID')).read().strip() for t in (tn,tw)]
class No(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*a,**k): return None
op=urllib.request.build_opener(urllib.request.ProxyHandler({}),No)
def get(port,p):
    err=''
    for i in range(3):
        try:
            h={'accept':'text/html','user-agent':'walk'}
            if cookie: h['cookie']=cookie
            with op.open(urllib.request.Request(f'http://localhost:{port}{p}',headers=h),timeout=90) as r: return r.status,dict(r.headers),r.read().decode('utf8','replace')
        except urllib.error.HTTPError as e: return e.code,dict(e.headers),e.read().decode('utf8','replace')
        except Exception as e: err=str(e)
    return 0,{},'ERR '+err
CHUNK=re.compile(r'/?_next/static/(?:chunks|css|media|immutable/media|immutable/chunks)/[A-Za-z0-9_\-.~/%()\[\]]+?\.(js|css|woff2?|avif|webp|png|jpg|jpeg|svg)')
SHORT=re.compile(r'static/chunks/[A-Za-z0-9_\-.~/%()\[\]]+?\.(js|css)')
MODS=re.compile(r'I\[(?:\d+|\\?"[^"\\]*\\?")\s*,\s*\[[^\]]*\]')
SCRIPT=re.compile(r'<script[^>]*src="[^"]*"[^>]*>\s*</script>')
LINK=re.compile(r'<link[^>]*href="[^"]*_next/static[^"]*"[^>]*/?>')
HEADKEEP=('cache-control','content-type','content-security-policy','content-security-policy-report-only','link','location','x-robots-tag','strict-transport-security','referrer-policy','permissions-policy','x-frame-options','x-content-type-options','reporting-endpoints','vary','set-cookie')
def even(t,i,port):
    t=re.sub(r'(anthony-the-great|prophet-malachi|xenia-of-rome)\.v[23]',r'\1.vN',t) if os.environ.get('ICONS') else t
    t=t.replace(IDS[i],'BUILD').replace(f'localhost:{port}','HOST')
    t=SCRIPT.sub('',t); t=LINK.sub('',t); t=MODS.sub('I[MOD',t); t=CHUNK.sub(lambda m:'PART.'+m.group(1),t); t=SHORT.sub(lambda m:'PART.'+m.group(1),t)
    t=re.sub(r'(dpl=)[A-Za-z0-9_-]+',r'\1D',t)
    t=re.sub(r'nonce(=|\\*":)\\*"[A-Za-z0-9_\-+/=]+\\*"','nonce',t)
    t=re.sub(r'"runtimeModuleIds":\[[0-9,]*\]','RT',t)
    return t
def one(p):
    (s1,h1,a),(s2,h2,b)=get(now,p),get(was,p)
    x,y=even(a,0,now),even(b,1,was)
    hh=[(k,{q.lower():v for q,v in h1.items()}.get(k),{q.lower():v for q,v in h2.items()}.get(k)) for k in HEADKEEP]
    NC=lambda z:re.sub(r'Expires=[^;]+;','',re.sub(r"'nonce-[^']+'",'N',z or ''))
    hh=[(k,NC(u).replace(f'localhost:{now}','HOST'),NC(v).replace(f'localhost:{was}','HOST')) for k,u,v in hh]
    hd=[t for t in hh if t[1]!=t[2] and t[0]!='link']
    d=[]
    if x!=y:
        # the rows that differ, cut at tags and at the data's own pieces
        cut=lambda t:re.split(r'(?<=>)|(?<=\\n)|(?<=\},)',t)
        u,v=collections.Counter(cut(x)),collections.Counter(cut(y))
        d=[[k[:400] for k in (u-v)][:60],[k[:400] for k in (v-u)][:60]]
    return p,s1,s2,len(a),len(b),hd,d,x==y
P=sorted(set(open(lst).read().strip().split(',')))
res=[]; codes=collections.Counter(); same=0
with cf.ThreadPoolExecutor(8) as ex:
    for r in ex.map(one,P):
        codes[(r[1],r[2])]+=1
        if r[7] and not r[5] and r[1]==r[2]: same+=1
        else: res.append(r)
json.dump(res,open(out,'w'),ensure_ascii=False,indent=0)
print(f'{len(P)} addresses; codes {dict(codes)}; whole page and headers the same {same}; not {len(res)}')
for r in res[:400]: print('  ',r[0],r[1],r[2],'size',r[3]-r[4],'headers',[t[0] for t in r[5]],'| now',[t[:150] for t in (r[6][0] if r[6] else [])][:2],'| before',[t[:150] for t in (r[6][1] if r[6] else [])][:2])

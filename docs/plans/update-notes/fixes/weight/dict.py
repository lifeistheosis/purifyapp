import os,zlib,random,collections,zstandard as zs,brotli,sys
from concurrent.futures import ProcessPoolExecutor
R='/home/user/exports/s-now'; M=1048576
def defl(b,d=None,l=9):
    c=zlib.compressobj(l,8,-15,9,0,d) if d else zlib.compressobj(l,8,-15,9); return len(c.compress(b)+c.flush())
def files(sub,suffix):
    out=[]
    for d,_,fs in os.walk(os.path.join(R,sub)):
        if '/_next' in d: continue
        for f in fs:
            if f.endswith(suffix): out.append(open(os.path.join(d,f),'rb').read())
    return out
G={'pages':('', 'index.txt'),'interlinear':('bible-data/interlinear','.json'),'commentary':('bible-data/commentary','.json'),'crossrefs':('bible-data/crossrefs','.json'),'crossref-words':('bible-data/crossref-words','.json'),'saints-data':('saints-data','.json')}
def one(k):
    fs=files(*G[k]); random.seed(1); s=random.sample(fs,min(len(fs),400)); 
    d32=zs.train_dictionary(32000,[x for f in s for x in [f[i:i+8000] for i in range(0,min(len(f),64000),8000)]]).as_bytes()
    sub=fs if len(fs)<1500 else random.sample(fs,1200); q=len(fs)/len(sub)
    r=[len(fs),sum(map(len,fs))/M, q*sum(defl(f,None,6) for f in sub)/M, q*sum(defl(f) for f in sub)/M, q*sum(defl(f,d32) for f in sub)/M, q*sum(len(brotli.compress(f,quality=11,lgwin=22)) for f in sub)/M]
    return k,r
if __name__=='__main__':
    print('kind files disk deflate6 deflate9 deflate+dict32k brotli11')
    with ProcessPoolExecutor(3) as e:
        for k,r in e.map(one,G): print(k,r[0],*[round(x,2) for x in r[1:]],flush=True)

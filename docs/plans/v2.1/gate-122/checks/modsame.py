#!/usr/bin/env python3
"""modsame.py <old export> <new export> : the code of two exports held against each other module by module (Turbopack keeps each source file as one numbered part): which parts are new, gone or changed, and what each says, so that one can tell whose file it is."""
import sys,os,re,collections
TOK=re.compile(r'"(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\'|(?<![\w$.])[A-Za-z_$][\w$]{0,2}(?![\w$])')
KEEP={'let','var','for','if','in','of','new','do','try','get','set'}
def plain(t):
    """The letters a build gives its own names change with their order: each is named by the place it is first met."""
    names={}
    def one(m):
        w=m.group(0)
        if w[0] in '"\'' or w in KEEP: return w
        if t[m.end():m.end()+1]==':' and t[max(0,m.start()-1):m.start()] in '{,': return w
        return names.setdefault(w,f'v{len(names)}')
    return TOK.sub(one,t)
def mods(root):
    out=collections.defaultdict(set); where=collections.defaultdict(set); n=0
    for d,_,fs in os.walk(os.path.join(root,'_next')):
        for f in fs:
            if not f.endswith('.js'): continue
            t=open(os.path.join(d,f),encoding='utf8',errors='replace').read(); n+=1
            cut=[m for m in re.finditer(r'(?<=[,\[])(\d{2,7}),(?=(?:[a-zA-Z_$]|\([a-zA-Z_$,]*\))=>|function\()',t)]
            for i,m in enumerate(cut):
                body=t[m.end():cut[i+1].start() if i+1<len(cut) else len(t)]
                body=re.sub(r'\]\);\s*(//.*)?$','',body).rstrip(','); body=re.sub(r'(,\d+)+$','',re.sub(r'[0-9a-z_~\-]{10,16}\.(?:js|css)','N.x',body)); body=plain(body)
                out[m.group(1)].add(body); where[m.group(1)].add(f)
    return out,where,n
a,wa,na=mods(sys.argv[1]); b,wb,nb=mods(sys.argv[2]); print(f'files of code {na} and {nb}, parts {len(a)} and {len(b)}')
gone=[k for k in a if k not in b]; new=[k for k in b if k not in a]; ch=[k for k in a if k in b and a[k]!=b[k]]
print(f'gone {len(gone)}, new {len(new)}, changed {len(ch)}')
def tell(s): q=re.findall(r'"([^"\\]{5,60})"',s); return ' | '.join(dict.fromkeys(q))[:260]
for k in gone: print('GONE',k,sum(map(len,a[k])),tell(max(a[k],key=len)))
for k in new: print('NEW',k,sum(map(len,b[k])),tell(max(b[k],key=len)))
for k in ch: print('CHANGED',k,[len(x) for x in a[k]],'=>',[len(x) for x in b[k]],tell(max(b[k],key=len)))
import difflib
if '--show' in sys.argv:
    for k in ch:
        x=[s for s in a[k] if s not in b[k]]; y=[s for s in b[k] if s not in a[k]]
        print('==',k,f'{len(x)} bodies only before, {len(y)} only now (of {len(a[k])} and {len(b[k])})')
        if not x or not y: continue
        p=re.split(r'(?<=[;{}])',x[0]); q=re.split(r'(?<=[;{}])',min(y,key=lambda s:abs(len(s)-len(x[0]))))
        n=0
        for l in difflib.unified_diff(p,q,lineterm='',n=0):
            if l[:2] in('--','++','@@'): continue
            print('   ',l[:300]); n+=1
            if n>14: print('    ...'); break

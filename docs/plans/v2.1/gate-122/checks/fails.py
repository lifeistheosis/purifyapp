"""fails.py <run> <older run> [walk...] : each walk of a gate's run: how it ended, and every line that says no, new against the older run or the same (numbers left out). Reads the files that run.sh fetched."""
import re,sys,glob,os
R,O=sys.argv[1:3]; only=set(sys.argv[3:]); B='/home/user/runs/'
def text(run,w):
    t=''
    for f in sorted(glob.glob(f'{B}{run}/{w}/*.log')+glob.glob(f'{B}{run}/{w}/*.txt')):
        if 'chain-' in f: continue
        t+=open(f,encoding='utf-8',errors='replace').read()+'\n'
    return re.sub(r'\x1b\[[0-9;]*m','',t).splitlines()
def key(l): return re.sub(r'\d+(\.\d+)?','#',l.strip())[:120]
def no(ls): return [l for l in ls if re.search(r'^\s*(FAIL|NO)\b|: FAIL ',l) or re.search(r'the switch into it: (cut|blank|jump)',l)]
walks=sorted(d for d in os.listdir(B+R) if os.path.isdir(B+R+'/'+d) and d not in('export','selftest'))
tot=0
for w in walks:
    if only and w not in only: continue
    c=open(glob.glob(f'{B}{R}/{w}/chain-*.txt')[0],encoding='utf-8',errors='replace').read().splitlines()
    end=[re.sub(r'\x1b\[[0-9;]*m','',l) for l in c if 'EXIT' in l]
    now=no(text(R,w)); then={key(l) for l in no(text(O,w))} if os.path.isdir(B+O+'/'+w) else set()
    new=[l for l in now if key(l) not in then]; gone=len(then-{key(l) for l in now}); tot+=len(new)
    code='/'.join(sorted({re.search(r'EXIT (\d+)',l)[1] for l in end})) if end else '?'
    print(f'{w:16} exit {code} | {len(now)} no: {len(now)-len(new)} as before, {len(new)} new, {gone} gone')
    for l in new: print('      NEW', l.strip()[:330])
print(len(walks),'walks,',tot,'new lines')

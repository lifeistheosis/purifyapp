import re,sys,urllib.parse
# python3 -I barred.py <the round's tree> <lists made by pics.mjs...>, from the repository's folder
R=sys.argv[1]+'/'
stem=lambda f: re.sub(r'\.(jpe?g|png|webp|avif)$','',f.rsplit('/',1)[-1])
t=open(R+'lib/marketing/heritagePictures.ts',encoding='utf-8').read()
short={stem(f) for f in re.findall(r'"((?:saints|covers|history|premium|shop|audio|calendar|front)/[^"]+\.(?:jpe?g|png|webp|avif))"',t)}
long_=set(stem(l.strip()) for l in open('docs/plans/saints/heritage-list/files.txt') if l.strip())
p=open('docs/plans/saints/heritage-list/heritage-list.patch',encoding='utf-8').read()
i=p.find('b/lib/marketing/heritagePictures.ts'); j=p.find('diff --git',i+10)
long2={stem(f) for f in re.findall(r'"((?:saints|covers|history|premium|shop|audio|calendar|front)/[^"]+\.(?:jpe?g|png|webp|avif))"','\n'.join(l for l in p[i:j].splitlines() if l.startswith('+')))}
print('files on the list of the tree',len(short),'| new ones, by files.txt',len(long_),'| by the patch',len(long2))
alls=short|long_|long2
seen=set()
for f in sys.argv[2:]:
    for l in open(f):
        if l.startswith('##') or not l.strip(): continue
        u=l.split()[-1]; u=urllib.parse.unquote(u); m=re.search(r'url=([^&]+)',u); u=m.group(1) if m else u
        seen.add(u)
for u in sorted(seen):
    s=stem(u); print('BARRED' if s in alls else '  ok  ', u)

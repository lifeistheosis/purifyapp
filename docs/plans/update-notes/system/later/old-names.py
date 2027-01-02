import re,sys,glob,collections
root=sys.argv[1]; dirs=sys.argv[2].split(","); write="-w" in sys.argv
tok=re.compile(r'(?<![\w/.-])((?:[a-z0-9\[\]&_>=*"\'.()-]+:)*)(bg|text|border(?:-[trblsexy])?|ring|ring-offset|from|via|to|stroke|fill|divide|outline|decoration|placeholder|accent|caret)-(paper|night-soft|night|gold-soft|gold|crimson-soft|premium-ink|premium-bright|premium-soft|premium|emerald-300|emerald-200)(?![\w/-])')
M={"paper":"ink","night":"page","night-soft":"card","gold":"accent","gold-soft":"accent","crimson-soft":"red","premium":"accent","premium-ink":"ink","premium-bright":"ink","premium-soft":"quiet","emerald-300":"green","emerald-200":"green"}
n=collections.Counter()
for d in dirs:
    for f in sorted(glob.glob(f"{root}/{d}/**/*.tsx",recursive=True)+glob.glob(f"{root}/{d}.tsx")):
        s=open(f).read(); out=[];last=0
        for m in tok.finditer(s):
            a=max(s.rfind('"',0,m.start()),s.rfind('`',0,m.start()),s.rfind("'",0,m.start())); b=min([x for x in(s.find('"',m.end()),s.find('`',m.end()),s.find("'",m.end())) if x>0] or [m.end()])
            ctx=s[a:b]; p,c=m.group(2),m.group(3); r=M[c]
            solid=re.search(r'(?<![\w:-])bg-(paper|gold|premium)(?![\w/-])|(?<![\w:-])bg-accent',ctx)
            if p=="text" and c=="night": r="on" if re.search(r'bg-(paper|gold|premium|accent|ink)(?![\w/-])',ctx) else "page"
            if p=="bg" and c=="paper" and re.search(r'text-(night|on-paper|on)(?![\w-])',ctx): r="accent"
            n[(f"{p}-{c}",f"{p}-{r}")]+=1; out.append(s[last:m.start()]+m.group(1)+p+"-"+r); last=m.end()
        if out and write: open(f,"w").write("".join(out)+s[last:])
for k,v in n.most_common(40): print(v,k)

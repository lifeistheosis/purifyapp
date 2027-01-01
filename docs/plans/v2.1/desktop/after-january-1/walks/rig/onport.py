import os,sys,glob
want={int(p) for p in sys.argv[1:]}; inodes={}
for f in [x for x in ("/proc/net/tcp","/proc/net/tcp6") if os.path.exists(x)]:
    for l in open(f).read().split("\n")[1:]:
        x=l.split()
        if len(x)>9 and x[3]=="0A" and int(x[1].split(":")[1],16) in want: inodes[x[9]]=int(x[1].split(":")[1],16)
for d in glob.glob("/proc/[0-9]*/fd/*"):
    try: t=os.readlink(d)
    except OSError: continue
    if t.startswith("socket:[") and t[8:-1] in inodes: print(d.split("/")[2], inodes[t[8:-1]])

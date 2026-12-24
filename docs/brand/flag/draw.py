# An American Orthodox flag in Purify's look, drawn from geometry. Units: 3000 by 1800 (5 by 3 feet). Emblem space: x right, y down, 0,0 at the heart of the shield.
import math, sys
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
from shapely import affinity as A
OUT=sys.argv[1]; NIGHT,WHITE,RED="#0b1430","#ffffff","#bd1f3a"; GAP=9
def bez(p0,p1,p2,p3,n=90): return [tuple((1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d for a,b,c,d in zip(p0,p1,p2,p3)) for t in (i/n for i in range(n+1))]
def path(start,*segs):
    """start, then segments: (x,y) a line, (c1,c2,p) a curve."""
    pts=[start]
    for s in segs:
        if isinstance(s[0],(int,float)): pts.append(s)
        else: pts+=bez(pts[-1],*s,n=40)[1:]
    return Polygon(pts).buffer(0)
def blade(c,w,tip=.24,base=1.0):
    """A feather along the curve c: w wide, its point on the upper side, as a primary's is."""
    n=len(c); L=[0]
    for a,b in zip(c,c[1:]): L.append(L[-1]+math.dist(a,b))
    up,dn=[],[]
    for i,(x,y) in enumerate(c):
        a=c[max(0,i-1)]; b=c[min(n-1,i+1)]; d=math.dist(a,b) or 1; nx,ny=(b[1]-a[1])/d,-(b[0]-a[0])/d; s=L[i]/L[-1]; h=w/2*(base+(1.16-base)*min(1,s/.5))
        k=max(0,(s-(1-tip))/tip); u=h*math.sqrt(max(0,1-(k*.92)**2.6)) if k<1 else 0; v=h*math.sqrt(max(0,1-k**1.7)); u=h*(1-k**3.2) if k else h
        up.append((x+nx*u,y+ny*u)); dn.append((x-nx*v,y-ny*v))
    return Polygon(up+dn[::-1]).buffer(0)
def ray(deg,r): return (r*math.cos(math.radians(deg)),-r*math.sin(math.radians(deg)))
def star(x,y,r,rot=0): return Polygon([(x+(r if i%2==0 else r*.382)*math.sin(math.radians(rot+36*i)),y-(r if i%2==0 else r*.382)*math.cos(math.radians(rot+36*i))) for i in range(10)])
def flip(g): return A.scale(g,-1,1,origin=(0,0))
def cut(g,*over): return g.difference(unary_union([o.buffer(GAP,join_style=1) for o in over]))

# ── the shield: the heart, Purify's night with Purify's own cross (public/purify-cross-mark.png, measured) ──
def heater(w,h,y0): return path((-w/2,y0),(w/2,y0),(w/2,y0+h*.40),((w/2,y0+h*.72),(w*.2,y0+h*.92),(0,y0+h)),((-w*.2,y0+h*.92),(-w/2,y0+h*.72),(-w/2,y0+h*.40)))
SY=-176; shield=heater(336,500,SY); inner=shield.buffer(-18,join_style=2)
u=1.92; cx,cy=-50*u,SY+52
def m(x,y): return (cx+x*u,cy+y*u)
cross=unary_union([Polygon([m(x0,y0),m(x1,y0),m(x1,y1),m(x0,y1)]) for x0,y0,x1,y1 in ((41,0,59,176),(23.2,18.3,76.8,36.3),(0,54.5,100,72.5))]+[Polygon([m(23.2,111.5),m(76.8,138.3),m(76.8,158),m(23.2,131)])])

# ── a wing: five feathers, red and white by turns. They leave the body level, as stripes, and rise side by side ──
X0,YT,R0,T=0,-176,1620,86; LIFT=4
def at(th,r): return (X0+r*math.sin(math.radians(th)),YT-R0+r*math.cos(math.radians(th)))
ENDS=[47.6,45.6,41.8,36.2,28.8]; wing=[]
for i,e in enumerate(ENDS):
    ri,ro=R0+i*T,R0+(i+1)*T; tip=math.degrees(380/ro); free=e*.40; up,dn=[],[]
    for k in range(161):
        th=e*k/160; q=max(0,(th-(e-free))/free); up.append(at(th,ri+(GAP/2 if i else 0)+(34 if i else 10)*q**2.0))
    for k in range(161):
        th=(e-tip)*k/160; dn.append(at(th,ro-GAP/2))
    end=up[-1]
    for k in range(1,60):
        q=k/60; th=(e-tip)+tip*q; dn.append(at(th,ro-GAP/2-(T-GAP/2-(GAP/2+34 if i else 10))*q**2.15))
    wing.append(A.rotate(Polygon(up+dn[::-1]).buffer(0),-LIFT,origin=(X0,YT)))

# ── a head, looking out: an American eagle's, flat of crown, heavy of brow, the beak long and hooked ──
K=1.0
def h(x,y): return (x*K+66,y*K-566)
def curve(a,b,c): return (h(*a),h(*b),h(*c))
def point(v0,tip,v1,bow=.16):
    """One feather's point between two valleys, its sides a little hollow."""
    def mid(a,b,k): mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2; return (mx+(b[1]-a[1])*k,my-(b[0]-a[0])*k)
    a=mid(v0,tip,bow*.5); b=mid(tip,v1,-bow); return [(h(*a),h(*a),h(*tip)),(h(*b),h(*b),h(*v1))]
nape=[(-14,268),(-56,250),(-10,196),(-52,176),(-2,126),(-40,102),(20,72)]
def ruff(a,c,b,n,l,d0,d1):
    """A row of n feather points along the curve a, c, b, each l long, turning from d0 to d1 degrees below level."""
    q=lambda t: ((1-t)**2*a[0]+2*(1-t)*t*c[0]+t*t*b[0],(1-t)**2*a[1]+2*(1-t)*t*c[1]+t*t*b[1]); out=[]
    for k in range(n):
        v0,v1,m=q(k/n),q((k+1)/n),q((k+.62)/n); an=math.radians(d0+(d1-d0)*(k+.5)/n); t=(m[0]+l*math.cos(an),m[1]+l*math.sin(an)); g=lambda p,r,z: (p[0]+(r[0]-p[0])*z,p[1]+(r[1]-p[1])*z)
        s1=g(v0,t,.55); s2=g(t,v1,.42); nx,ny=math.cos(an-math.pi/2),math.sin(an-math.pi/2)
        out+=[(h(*v0),h(s1[0]+nx*9,s1[1]+ny*9),h(*t)),(h(s2[0]+nx*5,s2[1]+ny*5),h(*v1),h(*v1))]
    return out
segs=[curve((-58,350),(-50,310),(-14,268))]
for k in range(0,6,2): segs+=point(nape[k],nape[k+1],nape[k+2],.22)
segs+=[curve((50,30),(98,10),(146,9)),curve((176,9),(200,18),(222,34)),curve((262,28),(306,36),(344,64)),curve((372,86),(382,128),(370,182)),curve((362,152),(344,134),(314,130)),curve((300,150),(262,162),(214,158)),
  curve((196,176),(190,198),(196,224)),curve((206,266),(236,306),(344,332))]
segs+=ruff((344,332),(268,404),(96,446),5,74,34,84)
segs+=[h(120,480)]
head=path(h(-52,430),*segs)
eye=path(h(140,54),h(224,92),curve((214,108),(190,112),(172,100)),curve((156,88),(146,72),(140,54)))
mouth=LineString(bez(h(184,122),h(214,134),h(258,132),h(318,129))).buffer(4.2,cap_style=2); cere=LineString(bez(h(224,32),h(212,52),h(218,72),h(236,92))).buffer(3.8,cap_style=2)
def hackle(x,y,l,a):
    l*=K; return A.translate(A.rotate(path((0,0),((l*.30,-l*.14),(l*.70,-l*.13),(l,0)),((l*.70,-l*.03),(l*.30,l*.01),(0,0))),a,origin=(0,0)),*h(x,y))
hack=[hackle(64,150,84,80),hackle(120,182,88,74),hackle(48,246,92,84),hackle(104,272,98,72),hackle(158,266,96,58),hackle(212,314,96,36),hackle(150,366,78,60)]
headR=cut(head,shield).difference(unary_union([eye,mouth,cere,*hack]))
wing=[cut(w,shield,head) for w in wing]

# ── the tail: three feathers, white, red, white: thirteen in all, seven red and six white, the flag's own stripes ──
tC=path((-48,220),(48,220),((52,330),(60,420),(64,480)),((60,536),(36,592),(0,644)),((-36,592),(-60,536),(-64,480)),((-60,420),(-52,330),(-48,220)))
tR=path((20,180),(168,80),((166,240),(204,404),(300,574)),((216,566),(96,528),(74,392)),((67,350),(50,290),(20,180)))
tailC=cut(tC,shield); tailR=cut(tR,shield,tC,*wing)

# ── thirteen stars: the first union, where an emperor's crown would be, set as a saint's halo ──
def halo(R,yc,span,r): return [star(R*math.sin(math.radians(a)),yc-R*math.cos(math.radians(a)),r) for a in (-span/2+span*i/12 for i in range(13))]
stars=halo(520,-408,164,47)

white=[*[w for i,w in enumerate(wing) if i%2]*1]; red=[w for i,w in enumerate(wing) if i%2==0]
W=unary_union(white+[headR,tailR]); R=unary_union(red); W=unary_union([W,flip(W),shield.difference(inner),cross,*stars]); R=unary_union([R,flip(R),tailC])
def d(g):
    out=[]
    for p in (g.geoms if hasattr(g,"geoms") else [g]):
        if p.area<14: continue
        for r in [p.exterior,*p.interiors]: out.append("M"+"L".join(f"{x:.1f} {y:.1f}" for x,y in list(r.coords)[:-1])+"Z")
    return "".join(out)
SC=.925; b=unary_union([W,R]).bounds; dy=900-SC*(b[1]+b[3])/2+6; print("emblem",[round(v) for v in b],"moved",round(dy))
open(OUT+"/flag.svg","w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3000 1800" width="3000" height="1800"><rect width="3000" height="1800" fill="{NIGHT}"/><g transform="translate(1500 {dy:.1f}) scale({SC})" fill-rule="evenodd"><path fill="{RED}" d="{d(R)}"/><path fill="{WHITE}" d="{d(W)}"/></g></svg>')

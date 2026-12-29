import sys,re,html
from html.parser import HTMLParser
class P(HTMLParser):
    def __init__(s): super().__init__(); s.o=[]; s.skip=0
    def handle_starttag(s,t,a):
        if t in('script','style','svg','nav','footer'): s.skip+=1
        if t in('p','li','h1','h2','h3','h4','tr','div','br'): s.o.append('\n')
    def handle_endtag(s,t):
        if t in('script','style','svg','nav','footer') and s.skip: s.skip-=1
    def handle_data(s,d):
        if not s.skip: s.o.append(d)
p=P(); p.feed(open(sys.argv[1],encoding='utf8',errors='replace').read())
t=re.sub(r'[ \t]+',' ',''.join(p.o)); t=re.sub(r'\n\s*\n+','\n',t); print(t.strip()[int(sys.argv[2]):int(sys.argv[3])])

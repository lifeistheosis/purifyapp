# letter.py <folder> <tree> : the letter as it would go: each link and each picture it asks for, and whether this tree answers it; its words beside its plain text
import sys, os, re, html
d, tree = sys.argv[1:3]; h = open(os.path.join(d, 'release-night.html'), encoding='utf8').read()
print(len(h)//1024, 'KB of html;', 'Gmail cuts at 102 KB'); hrefs = [html.unescape(x) for x in re.findall(r'href="([^"]*)"', h)]; srcs = [html.unescape(x) for x in re.findall(r'src="([^"]*)"', h)]
print(len(hrefs), 'links:'); [print('  ', x) for x in dict.fromkeys(hrefs)]
print(len(srcs), 'pictures:'); 
for x in dict.fromkeys(srcs):
    p = re.sub(r'^(https://purifyapp\.net|file://' + re.escape(tree) + '/public)', '', x).split('?')[0]; f = os.path.join(tree, 'public', p.lstrip('/')); print('  ', x, '|', (str(os.path.getsize(f)) + ' bytes in the tree') if os.path.exists(f) else 'NOT IN THE TREE')
alts = re.findall(r'<img[^>]*?alt="([^"]*)"', h); print('said for each picture:', [a[:70] for a in alts])

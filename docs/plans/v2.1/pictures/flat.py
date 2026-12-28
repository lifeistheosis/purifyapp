# how many 8 by 8 blocks are dead flat (a ring's or a block's making), and how far each file is from the picture it was saved from
import sys,numpy as np
from PIL import Image
raw=np.asarray(Image.open(sys.argv[1]).convert("L")).astype(float)
def b(a):h,w=a.shape;a=a[:h//8*8,:w//8*8].reshape(h//8,8,w//8,8).swapaxes(1,2).reshape(-1,64);return a
R=b(raw);sm=(R.mean(1)>14)
for f in [sys.argv[1]]+sys.argv[2:]:
    a=np.asarray(Image.open(f).convert("L").resize(raw.shape[::-1])).astype(float);B=b(a)
    print(f.ljust(26),"flat %4.1f%%"%(100*(B[sm].std(1)<.35).mean()),"grain kept %.2f"%(B[sm].std(1).mean()/R[sm].std(1).mean()),"off %.2f"%np.abs(a-raw).mean())

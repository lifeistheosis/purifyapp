# Makes one of the house's own drawings four times larger, on this machine: python enlarge.py REALESRGAN_X4PLUS_UP4X <drawing> <out.png>
# NEVER an icon, a fresco, a manuscript or a photograph: it would invent a face. See README.md for where the model comes from (it is not kept here).
import ncnn,numpy as np,sys,time
from PIL import Image
model,src,dst=sys.argv[1:4]; thr=int(sys.argv[4]) if len(sys.argv)>4 else 4
net=ncnn.Net(); net.opt.num_threads=thr; net.opt.use_vulkan_compute=False
net.load_param(f"m/{model}.param"); net.load_model(f"m/{model}.bin")
a=np.asarray(Image.open(src).convert("RGB")).astype(np.float32)/255
H,W,_=a.shape; P=16; T=256; S=4
p=np.pad(a,((P,P),(P,P),(0,0)),mode="reflect"); out=np.zeros((H*S,W*S,3),np.float32); t=time.time()
inn=net.input_names()[0]; outn=net.output_names()[0]
for y in range(0,H,T):
  for x in range(0,W,T):
    h=min(T,H-y); w=min(T,W-x)
    tile=np.ascontiguousarray(p[y:y+h+2*P,x:x+w+2*P].transpose(2,0,1))
    ex=net.create_extractor(); ex.input(inn,ncnn.Mat(tile).clone()); _,o=ex.extract(outn)
    o=np.array(o).transpose(1,2,0)
    out[y*S:(y+h)*S,x*S:(x+w)*S]=o[P*S:(P+h)*S,P*S:(P+w)*S]
Image.fromarray((out.clip(0,1)*65535/257+.5).astype(np.uint8)).save(dst); np.save(dst+".npy",(out.clip(0,1).mean(2)*65535).astype(np.uint16)); print(dst,out.shape,round(time.time()-t),"s")

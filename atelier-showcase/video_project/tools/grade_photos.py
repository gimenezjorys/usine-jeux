"""Étalonnage commun des photos : python3 grade_photos.py source.jpg sortie.jpg 2400 (noirs relevés, bleus adoucis, ton chaud)."""
import sys,numpy as np
from PIL import Image
src,dst,w=sys.argv[1],sys.argv[2],int(sys.argv[3])
im=Image.open(src).convert('RGB');
if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
a=np.asarray(im).astype(np.float32)/255
l=(a*[0.2126,0.7152,0.0722]).sum(2,keepdims=True)
sat=0.78
# calmer blues: extra desat where blue dominates
blue=np.clip((a[...,2:3]-a[...,0:1])*2.2,0,1)
s=sat-0.25*blue
a=l+(a-l)*s
a=a*[1.03,1.0,0.94]+[0.012,0.008,0.0]          # warm
a=0.035+a*0.95                                   # lifted blacks
a=np.clip(a,0,1); a=a**1.03
a=np.clip(a*1.0,0,1)
Image.fromarray((a*255+0.5).astype(np.uint8)).save(dst,quality=86,optimize=True,progressive=True)

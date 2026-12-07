"""Étalonnage : python3 grade_photos.py source.jpg sortie.jpg largeur mode   (mode : airy | ember)"""
import sys,numpy as np
from PIL import Image
src,dst,w,mode=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4]
im=Image.open(src).convert('RGB')
if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
a=np.asarray(im).astype(np.float32)/255
l=(a*[0.2126,0.7152,0.0722]).sum(2,keepdims=True)
blue=np.clip((a[...,2:3]-a[...,0:1])*2.2,0,1)
if mode=='airy':
    a=l+(a-l)*(0.8-0.18*blue); a=a*[1.02,1.0,0.96]+[0.01,0.008,0.004]; a=0.06+a*0.92; a=a**0.96
else:
    a=l+(a-l)*(0.86-0.3*blue); a=a*[1.06,0.99,0.88]; a=np.clip(a,0,1)**1.12; a=0.018+a*0.97
Image.fromarray((np.clip(a,0,1)*255+0.5).astype(np.uint8)).save(dst,quality=86,optimize=True,progressive=True)

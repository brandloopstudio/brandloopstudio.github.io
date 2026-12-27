# Repara el recorte de Sisú (vista de frente): completa la panza con su otra mitad en espejo, con la unión difuminada
import sys,numpy as np
from PIL import Image,ImageFilter
G=lambda m,r:np.array(Image.fromarray((np.clip(m,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)))/255.
im=Image.open(sys.argv[1]).convert('RGBA');f=np.array(im.crop((0,0,300,378))).astype(float);H,W=f.shape[:2];c=148.77
yy,xx=np.mgrid[0:H,0:W];mx=np.clip(np.round(2*c-xx).astype(int),0,W-1);m=f[yy,mx]
hole=(yy>=235)&(yy<=322)&(xx<c)&(f[...,3]<250)&(m[...,3]>200)
near=np.array(Image.fromarray(hole.astype('uint8')*255).filter(ImageFilter.MaxFilter(17)))>0
w=np.clip(G(near.astype(float),5)*1.15,0,1)*((xx<c+3)&(m[...,3]>120)&(yy>=215));w=np.where(hole,1,w)
# las dos mitades tienen luz distinta: se iguala el tono con el de la panza que sí quedó
b=(yy>=190)&(yy<235)&(xx>95)&(xx<c)&(f[...,3]>250);k=f[b][:,:3].mean(0)/m[b][:,:3].mean(0)
m2=m.copy();m2[...,:3]=np.clip(m[...,:3]*k,0,255);o=f*(1-w[...,None])+m2*w[...,None];o[...,3]=np.maximum(f[...,3],m[...,3]*(w>0.02)*(hole|(f[...,3]>250)))
# hueco del centro
z=(yy>=296)&(yy<=322)&(np.abs(xx-c)<24)&(o[...,3]<255)
o[z,:3]=[205,196,196];o[z,3]=255
im.paste(Image.fromarray(np.clip(o,0,255).astype('uint8')),(0,0));im.save(sys.argv[2])

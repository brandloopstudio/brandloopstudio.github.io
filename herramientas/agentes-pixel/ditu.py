# Repara el recorte de Ditu (vista de frente): rellena la barbilla que se comió el recorte y quita los restos del fondo en el cuello
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
src,dst=sys.argv[1:3]; im=Image.open(src).convert('RGBA'); S=4
f=im.crop((0,0,300,378)); a=np.array(f).astype(float); H,W=a.shape[:2]
yy,xx=np.mgrid[0:H,0:W]
# restos azulados del fondo en la zona del cuello
cx=151; r,g,b=a[...,0],a[...,1],a[...,2]
neck=(yy>=166)&(yy<=184)&((xx<cx-17)|(xx>cx+17))&(b>=r+3); a[neck,3]=0
# barbilla: curva inferior de la cabeza
m=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(m); pts=[]
for i in range(121):
    t=i/120*2-1; pts.append(((cx+t*78)*S,(135.5+34.5*(1-abs(t)**2.35)**.62)*S))
d.polygon(pts+[((cx+60)*S,128*S),((cx-60)*S,128*S)],fill=255); m=np.array(m.resize((W,H),Image.LANCZOS)).astype(float)/255
n=np.clip((yy-138)/31,0,1); u=np.clip(np.abs(xx-cx)/78,0,1)
hi=np.array([214,200,199.]); lo=np.array([128,113,110.]); k=np.clip(n**1.5*.85+u**4*.35,0,1)[...,None]; fill=hi*(1-k)+lo*k
near=(yy>=139)&(yy<=172)  # dentro de la barbilla manda el relleno suave, sin el borde roto
white=(a[...,:3].min(-1)>95)&(a[...,1]<a[...,0]+4)
face=Image.fromarray((near&(white|(a[...,3]<250))).astype('uint8')*255).filter(ImageFilter.GaussianBlur(.8)); face=np.array(face)/255.
w=(m*face)[...,None]; al=a[...,3:]/255; out=np.zeros_like(a); A=np.maximum(al*(1-w)+w, 0)
out[...,:3]=np.where(A>0,(a[...,:3]*al*(1-w)+fill*w)/np.maximum(A,1e-6),0); out[...,3]=A[...,0]*255
o=im.copy(); o.paste(Image.fromarray(np.clip(out,0,255).astype('uint8'),'RGBA'),(0,0)); o.save(dst)

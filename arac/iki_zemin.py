"""Aynı görselin siyah ve beyaz zeminli ekran görüntüsünden saydam görsel çıkarır.
Kullanım: python3 arac/iki_zemin.py siyah.jpg beyaz.jpg cikti.webp [yukseklik]"""
import sys,numpy as np
from PIL import Image
s,b=[np.array(Image.open(x).convert('RGB')).astype(float)[:int(sys.argv[4]) if len(sys.argv)>4 else 683] for x in sys.argv[1:3]]
a=1-np.clip((b-s).mean(2),0,255)/255; a[a<.1]=0; a[a>.94]=1
rgb=np.where(a[...,None]>0,s/np.maximum(a[...,None],.05),0).clip(0,255); Image.fromarray(np.dstack([rgb,a*255]).astype('uint8')).save(sys.argv[3],quality=94,method=6)

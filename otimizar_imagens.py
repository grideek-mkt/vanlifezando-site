# Cria img_web/ com as fotos no tamanho certo para o PDF (cerca de 200 dpi), a partir de needs.json
import json, os
from PIL import Image, ImageEnhance, ImageFilter
D=os.path.dirname(os.path.abspath(__file__)); DPI=200
needs=json.load(open(D+'/needs.json'))
os.makedirs(D+'/img_web',exist_ok=True)
for f in os.listdir(D+'/img_web'): os.remove(D+'/img_web/'+f)
for name,s in needs.items():
    src=D+'/img/'+name
    if not os.path.exists(src): continue
    im=Image.open(src); im=im.convert('RGB')
    k=min(1.0, s*DPI/96*1.1)
    if k<1: im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS)
    # melhoria leve e natural: um pouco mais de contraste e cor, e nitidez suave (sem exagero)
    im=ImageEnhance.Contrast(im).enhance(1.05)
    im=ImageEnhance.Color(im).enhance(1.06)
    im=im.filter(ImageFilter.UnsharpMask(radius=1.0,percent=45,threshold=3))
    im.save(D+'/img_web/'+name,quality=85,optimize=True,progressive=True,subsampling=0)
print(len(needs),'fotos')

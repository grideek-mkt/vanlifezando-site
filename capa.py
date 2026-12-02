# Capa oficial Vanlifezando (modelo: DOLOMITAS sem perrengue). Troque FOTO, TOPO, textos e os 7 temas do painel.
import os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageEnhance
G=os.path.dirname(os.path.abspath(__file__)); IMG='file://'+G+'/img/'; FONT='file://'+G+'/fraunces-latin-600-normal.woff2'
FOTO='capa.jpg'; TOPO=50  # mm: onde a foto começa. O assunto principal (montanha, lago, van) deve ficar logo abaixo do subtítulo
TITULO_1='TÍTULO'; TITULO_2='SEGUNDA LINHA'   # 1ª linha creme, 2ª laranja itálico (ajuste TAM_1/TAM_2 entre 46 e 74 pt para caber)
TAM_1=54; TAM_2=46
FAIXA='GUIA PRÁTICO'
SUB_1='Primeira parte do subtítulo:'; SUB_2='trecho final, que fica em laranja numa linha própria'
# Painel lateral: 7 temas com ícones de traço creme. Os ícones abaixo são do guia das Dolomitas: troque nome e desenho (SVG 24x24).

# 1. assa o fundo (foto + degradês) numa imagem só, sem transparência no PDF
im=Image.open(f'{G}/img/{FOTO}').convert('RGB')
im=ImageEnhance.Contrast(im).enhance(1.04); im=ImageEnhance.Color(im).enhance(1.05)
im.save(f'{G}/_capa_foto.jpg',quality=94)
bg=f"""<!doctype html><meta charset=utf-8><style>*{{margin:0}}</style><div style="width:210mm;height:297mm;position:relative;overflow:hidden;background:#1B2418">
<img src="file://{G}/_capa_foto.jpg" style="position:absolute;left:0;top:{TOPO}mm;width:210mm;height:{297-TOPO}mm;object-fit:cover;object-position:50% 0%">
<div style="position:absolute;inset:0;background:radial-gradient(ellipse 85% 70% at 55% 62%,#1B241800 45%,#1B2418aa 100%)"></div>
<div style="position:absolute;left:0;right:0;top:0;height:178mm;background:linear-gradient(#1B2418 0mm,#1B2418 {TOPO+2}mm,#1B2418e0 70mm,#1B2418a0 92mm,#1B241850 114mm,#1B241815 136mm,#1B241800 156mm)"></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:60mm;background:linear-gradient(#1B241800,#1B2418d0)"></div>
<svg style="position:absolute;left:0;top:50.5mm" width="31mm" height="196mm" viewBox="0 0 31 196" preserveAspectRatio="none"><path d="M0 0H24L30 6V190L24 196H0Z" fill="#1B2418" fill-opacity=".72"/></svg></div>"""
open(f'{G}/_capa_bg.html','w').write(bg)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':794,'height':1123},device_scale_factor=2)
    pg.goto(f'file://{G}/_capa_bg.html'); pg.wait_for_timeout(500)
    pg.screenshot(path=f'{G}/_capa_bg.png',clip={'x':0,'y':0,'width':794,'height':1123}); b.close()
Image.open(f'{G}/_capa_bg.png').convert('RGB').save(f'{G}/img/capa-fundo.jpg',quality=90)

# 2. ícones do painel lateral (traço creme, mesmo estilo da outra capa)
S='fill="none" stroke="#F6ECDF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"'
ic={'ROTEIROS':f'<g {S}><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h6a3.5 3.5 0 000-7h-4a3.5 3.5 0 010-7h6"/></g>',
'TRILHAS':f'<path {S} d="M3 19l6.5-11 4 6.5 2.5-4L21 19z"/>',
'TELEFÉRICOS':f'<g {S}><path d="M3 5l18-2M12 4v5"/><rect x="7" y="9" width="10" height="9" rx="2"/><path d="M7 13h10"/></g>',
'RESERVAS':f'<g {S}><rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8 3.5v4M16 3.5v4"/></g>',
'CAMPINGS':f'<g {S}><path d="M3 17V7h12l3 4h3v6z"/><path d="M15 7v4h6"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></g>',
'COORDENADAS':f'<g {S}><path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.6"/></g>',
'CUSTOS':f'<g {S}><circle cx="12" cy="12" r="8"/><path d="M15 8.6A4.2 4.2 0 1015 15.4M7 10.8h6M7 13.2h6"/></g>'}
col='<div style="width:12mm;height:.3mm;background:#B98A55"></div>'.join(f'<div style="display:flex;flex-direction:column;align-items:center;gap:1.4mm"><svg viewBox="0 0 24 24" width="9mm" height="9mm">{v}</svg><span style="font-size:5.6pt;letter-spacing:.14em;color:#F6ECDF;font-weight:600">{k}</span></div>' for k,v in ic.items())
F="font-family:'Fraunces',Georgia,serif;font-weight:600"
frag=f"""<div style="position:absolute;left:0;top:0;width:210mm;height:297mm;overflow:hidden;background:#1B2418;font-family:'Poppins',sans-serif">
<img src="{IMG}capa-fundo.jpg" style="position:absolute;left:0;top:0;width:210mm;height:297mm">
<svg style="position:absolute;left:0;top:50.5mm" width="31mm" height="196mm" viewBox="0 0 31 196" preserveAspectRatio="none">
<path d="M0 .3H23.8L29.7 6.2V189.8L23.8 195.7H0" fill="none" stroke="#DDA15E" stroke-width=".5"/></svg>
<div style="position:absolute;left:0;top:50.5mm;width:30mm;height:196mm;display:flex;flex-direction:column;justify-content:space-evenly;align-items:center;padding:3mm 0">{col}</div>
<div style="position:absolute;left:38mm;right:12mm;top:16mm;color:#F6ECDF">
<div style="font-size:8pt;letter-spacing:.32em;font-weight:600;color:#DDA15E">VANLIFEZANDO APRESENTA</div>
<div style="{F};font-size:{TAM_1}pt;line-height:.9;margin-top:5mm;letter-spacing:.01em">{TITULO_1}</div>
<div style="{F};font-size:{TAM_2}pt;line-height:1.05;color:#DDA15E;font-style:italic;letter-spacing:.01em;white-space:nowrap">{TITULO_2}</div>
<div style="display:inline-flex;align-items:center;gap:3mm;background:#BC6C25;color:#F6ECDF;padding:2.4mm 5mm;margin-top:5mm;transform:skewX(-8deg)">
<span style="transform:skewX(8deg);font-size:12pt;font-weight:700;letter-spacing:.14em">{FAIXA}</span></div>
<div style="font-size:10.5pt;line-height:1.5;margin-top:4mm;max-width:140mm">{SUB_1}<br><span style="color:#DDA15E">{SUB_2}</span></div></div>
<div style="position:absolute;right:12mm;bottom:12mm;color:#F6ECDF;text-align:right"><div style="font-size:11pt;letter-spacing:.34em;font-weight:600">NICA & BRUNO</div></div>
</div>"""
open(f'{G}/capa.frag','w',encoding='utf-8').write(frag)
html=f"""<!doctype html><meta charset=utf-8><style>@font-face{{font-family:'Fraunces';src:url('{FONT}') format('woff2');font-weight:600}}*{{margin:0;padding:0;box-sizing:border-box}}body{{-webkit-print-color-adjust:exact}}</style><div style="width:210mm;height:297mm;position:relative">{frag}</div>"""
out=os.path.dirname(os.path.abspath(__file__))
open(f'{out}/Capa.html','w',encoding='utf-8').write(html)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':794,'height':1123},device_scale_factor=2)
    pg.goto(f'file://{out}/Capa.html'); pg.wait_for_timeout(700)
    pg.screenshot(path=f'{out}/Capa.png',clip={'x':0,'y':0,'width':794,'height':1123}); b.close()
print('ok')

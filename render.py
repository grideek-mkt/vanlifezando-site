# Gera o PDF do e-book a partir de livro.html (uso: python3 render.py saida.pdf).
# Fotos: começam na proporção natural (sem cortar). Se a página estourar, as fotos diminuem;
# se sobrar espaço, primeiro aumenta o espaço entre os blocos e só depois as fotos crescem um pouco.
import os, sys
from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter
D=os.path.dirname(os.path.abspath(__file__)); OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/r.pdf'
FIT = r"""(()=>{
 const MM=3.78, ALVO=5*MM, out=[];
 document.querySelectorAll('.pg').forEach((s,i)=>{
  const inn=s.querySelector('.in'); if(!inn){out.push([i+1,'-']);return;}
  const livre=()=>{let m=0;inn.querySelectorAll('*').forEach(e=>{const b=e.getBoundingClientRect();if(b.height>0)m=Math.max(m,b.bottom)});return inn.getBoundingClientRect().bottom-m;};
  const fts=[...inn.querySelectorAll('.ft:not(.fix)')];
  const base=fts.map(f=>f.offsetHeight);
  const escala=k=>fts.forEach((f,n)=>f.style.height=Math.max(55*MM,Math.min(150*MM,base[n]*k))+'px');
  // 1) estourou: diminui todas as fotos na mesma proporção
  if(fts.length && livre()<ALVO-1){let lo=0.5,hi=1;for(let t=0;t<14;t++){const m=(lo+hi)/2;escala(m);if(livre()>=ALVO)lo=m;else hi=m;}escala(lo);}
  // 2) sobrou: primeiro mais espaço entre os blocos (até 12 mm)
  let l=livre();
  const h2=inn.querySelector(':scope > h2'), kick=inn.querySelector(':scope > .kick');
  const fixos=(h2?1:0)+(kick?1:0); const n=Math.max(1,inn.children.length-1-fixos);
  if(l>ALVO){const gap=parseFloat(getComputedStyle(inn).rowGap); const ng=Math.min(12*MM,gap+(l-ALVO)/n); const ex=ng-gap; inn.style.gap=ng+'px';
    // o espaço entre o título e o conteúdo fica sempre igual
    if(h2) h2.style.marginBottom=(-ex)+'px';
    if(kick) kick.style.marginBottom=(parseFloat(getComputedStyle(kick).marginBottom)-ex)+'px';}
  // 3) ainda sobrou: todas as fotos crescem na mesma proporção
  l=livre(); if(fts.length && l>ALVO+2){let lo=1,hi=2.2;for(let t=0;t<14;t++){const m=(lo+hi)/2;escala(m);if(livre()>=ALVO)lo=m;else hi=m;}escala(lo);}
  out.push([i+1,Math.round(livre()/MM)]);
 }); return out;})()"""

# Espaço padrão de 20 px entre a legenda de cada foto e o que vem logo abaixo dela.
SPACE = r"""((alvo)=>{
 const res=[];
 document.querySelectorAll('.pg').forEach((pg,pi)=>{
  pg.querySelectorAll('.leg').forEach(leg=>{
   const w=leg.parentElement; const lb=leg.getBoundingClientRect();
   if(!lb.height) return;
   let best=null;
   pg.querySelectorAll('*').forEach(e=>{
     if(w.contains(e)||e.contains(w)) return;
     const b=e.getBoundingClientRect(); if(b.height<=0||b.width<=0) return;
     if(b.top < lb.bottom-0.5) return;
     const ov=Math.min(b.right,lb.right)-Math.max(b.left,lb.left); if(ov<=2) return;
     if(best===null||b.top<best) best=b.top;
   });
   if(best===null) return;
   const d=best-lb.bottom; const delta=alvo-d;
   if(Math.abs(delta)>0.5){const mb=parseFloat(getComputedStyle(w).marginBottom)||0; w.style.marginBottom=(mb+delta)+'px';}
   res.push([pi+1,Math.round(d)]);
  });
 });
 return res;})"""

# Se depois do espaço das legendas alguma página estourou, todas as fotos dela diminuem um pouco (inclusive as de proporção fixa).
POST = r"""(()=>{
 const MM=3.78, ALVO=5*MM, out=[];
 document.querySelectorAll('.pg').forEach((s,i)=>{
  const inn=s.querySelector('.in'); if(!inn) return;
  const livre=()=>{let m=0;inn.querySelectorAll('*').forEach(e=>{const b=e.getBoundingClientRect();if(b.height>0)m=Math.max(m,b.bottom)});return inn.getBoundingClientRect().bottom-m;};
  const meta=Math.min(ALVO,(window.__antes||{})[i]??ALVO);
  if(livre()>=meta-1) return;
  const fts=[...inn.querySelectorAll('.ft')]; if(!fts.length) return;
  const base=fts.map(f=>[f.offsetWidth,f.offsetHeight,f.style.aspectRatio!=='']);
  const escala=k=>fts.forEach((f,n)=>{const [w,h,ar]=base[n]; if(ar){f.style.width=(w*k)+'px';f.style.marginLeft='auto';f.style.marginRight='auto';} else f.style.height=(h*k)+'px';});
  let lo=0.6,hi=1;for(let t=0;t<14;t++){const m=(lo+hi)/2;escala(m);if(livre()>=meta)lo=m;else hi=m;}escala(lo);
  out.push([i+1,Math.round(lo*100)]);
 }); return out;})()"""
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':794,'height':1123})
    pg.goto('file://'+D+'/livro.html', timeout=180000); pg.wait_for_timeout(2500)
    print(pg.evaluate(FIT))
    pg.evaluate("""(()=>{const a={};document.querySelectorAll('.pg').forEach((s,i)=>{const inn=s.querySelector('.in');if(!inn)return;let m=0;inn.querySelectorAll('*').forEach(e=>{const b=e.getBoundingClientRect();if(b.height>0)m=Math.max(m,b.bottom)});a[i]=inn.getBoundingClientRect().bottom-m;});window.__antes=a;})()""")
    for _k in range(3): _r=pg.evaluate(SPACE+"(20)")
    for _k in range(2):
        print('paginas ajustadas (fotos %):',pg.evaluate(POST))
        for _j in range(2): pg.evaluate(SPACE+"(20)")
    _fora=[x for x in pg.evaluate(SPACE+"(20)") if abs(x[1]-20)>1]
    print('legendas fora dos 20px:',_fora[:40], len(_fora))
    needs=pg.evaluate("""(()=>{const o={};document.querySelectorAll('img').forEach(im=>{const r=im.getBoundingClientRect();if(!im.naturalWidth||!r.width)return;
      const fit=getComputedStyle(im).objectFit; const sx=r.width/im.naturalWidth, sy=r.height/im.naturalHeight;
      const s=(fit==='contain')?Math.min(sx,sy):(fit==='cover'?Math.max(sx,sy):Math.max(sx,sy));
      const k=decodeURIComponent(im.src.split('/').pop()); o[k]=Math.max(o[k]||0,s);});return o;})()""")
    import json as _jn; _jn.dump(needs,open(D+'/needs.json','w'))
    pg.pdf(path=D+'/tmp.pdf', width='210mm', height='297mm', print_background=True, prefer_css_page_size=True)
    b.close()
w=PdfWriter(clone_from=PdfReader(D+'/tmp.pdf'))
import json as _j
try:
    _mk=_j.load(open(D+'/marcadores.json',encoding='utf-8'))
    for _t,_p,_it in _mk:
        _pp=_p or next((q for _,q in _it if q),None)
        if not _pp: continue
        par=w.add_outline_item(_t,int(_pp)-1)
        for _n,_q in _it:
            if _q: w.add_outline_item(_n,int(_q)-1,parent=par)
except Exception as e: print('marcadores:',e)
_meta=_j.load(open(D+'/livro_meta.json',encoding='utf-8')) if os.path.exists(D+'/livro_meta.json') else {}
w.add_metadata({'/Title':_meta.get('titulo','Guia Vanlifezando'),'/Author':'Nica & Bruno · Vanlifezando'})
w.write(OUT); os.remove(D+'/tmp.pdf'); print('ok', len(w.pages))

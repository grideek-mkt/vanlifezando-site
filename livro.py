# -*- coding: utf-8 -*-
# MODELO DE E-BOOK VANLIFEZANDO (padrão dos guias "Do Zero à Estrada", "Elétrica sem mistério" e "DOLOMITAS sem perrengue").
# Copie esta pasta, preencha a CONFIGURAÇÃO e escreva as páginas na parte CONTEÚDO usando as funções prontas.
# Gerar: ver LEIA-ME.md (python3 livro.py && python3 render.py /tmp/t.pdf ...).
import os, json
D = os.path.dirname(os.path.abspath(__file__))
IMG = 'file://' + D + '/' + os.environ.get('IMGDIR', 'img') + '/'
FONT = 'file://' + D + '/fraunces-latin-600-normal.woff2'

# ======================= CONFIGURAÇÃO DO GUIA =======================
TITULO_1 = 'TÍTULO'            # 1ª linha da capa (creme)
TITULO_2 = 'SEGUNDA LINHA'     # 2ª linha (laranja, itálico)
CAB = TITULO_1 + ' ' + TITULO_2  # aparece no cabeçalho de todas as páginas
FAIXA = 'GUIA PRÁTICO'         # faixa laranja inclinada da capa
EDICAO = 'EDIÇÃO 2026'

CSS = f'''
@font-face{{font-family:'Fraunces';src:url('{FONT}') format('woff2');font-weight:600}}
@page{{size:210mm 297mm;margin:0}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:'Poppins',sans-serif;color:#1B2418;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.pg{{width:210mm;height:297mm;position:relative;overflow:hidden;break-after:page;background:#fff}}
img{{display:block;width:100%;height:100%;object-fit:cover}}
.cab{{position:absolute;left:16mm;right:0;top:8mm;display:flex;justify-content:space-between;align-items:center;font-size:6.6pt;letter-spacing:.18em;color:#9a9480;font-weight:600}}
.cab span:first-child{{flex:1;border-bottom:1px solid #DDA15E;padding-bottom:1.6mm;margin-right:4mm}}
.cab span:last-child{{background:#1B2418;color:#F6ECDF;padding:1.6mm 16mm 1.6mm 5mm;clip-path:polygon(2.6mm 0,100% 0,100% 100%,0 100%,0 2.6mm)}}
.in{{position:absolute;left:16mm;right:16mm;top:20mm;bottom:14mm;display:flex;flex-direction:column;gap:7mm}}
h2{{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:25pt;line-height:1.1}}
h3{{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:11.5pt;line-height:1.25;margin-bottom:1.5mm}}
p{{font-size:9.6pt;line-height:1.62;color:#2c3328}}
p+p{{margin-top:2.6mm}}
b{{font-weight:600;color:#1B2418}}
.kick{{align-self:flex-start;font-size:7pt;letter-spacing:.24em;color:#F6ECDF;background:#BC6C25;font-weight:600;padding:1.2mm 3.4mm;transform:skewX(-8deg);margin-bottom:-5mm}}
.c2{{columns:2;column-gap:7mm}}.c2 p{{margin:0 0 2.8mm;break-inside:avoid-column}}
.c3{{columns:3;column-gap:6mm}}.c3 p{{margin:0 0 2.8mm}}
.g2{{display:grid;grid-template-columns:1fr 1fr;gap:8mm;align-items:start}}
.g3{{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5mm;align-items:start}}
.areia{{background:#F6ECDF;padding:5.5mm 6mm 5.5mm 4.8mm;align-self:start;border-left:1.4mm solid #BC6C25}}
.dest{{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:14.5pt;line-height:1.32;color:#BC6C25}}
.dest.p{{font-size:12.5pt}}
.ft{{overflow:hidden;flex:none;background:#DDA15E;padding:.45mm;clip-path:polygon(0 0,calc(100% - 4.5mm) 0,100% 4.5mm,100% 100%,4.5mm 100%,0 calc(100% - 4.5mm))}}
.ft img{{clip-path:polygon(0 0,calc(100% - 4.13mm) 0,100% 4.13mm,100% 100%,4.13mm 100%,0 calc(100% - 4.13mm))}}
.leg{{position:absolute;left:0;right:0;top:100%;font-size:7.6pt;color:#5f5a4d;margin-top:1.4mm;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.lst{{list-style:none;display:flex;flex-direction:column;gap:1.5mm;margin-top:1.5mm}}
.lst li{{position:relative;padding-left:4.2mm;font-size:9.3pt;line-height:1.5}}
.lst li::before{{content:"";position:absolute;left:0;top:2.1mm;width:1.8mm;height:1.8mm;border-radius:50%;background:#DDA15E}}
.nota{{border-left:2px solid #BC6C25;padding:.6mm 0 .6mm 4mm}}
.nota b.t{{display:block;font-size:7.2pt;letter-spacing:.16em;color:#8A4B12;margin-bottom:1.2mm;font-weight:600;white-space:nowrap}}
.nota p{{font-size:9.4pt}}
.kf{{display:flex;flex-direction:column;gap:4mm}}
.kf div{{border-bottom:1px solid #e3d3bd;padding-bottom:3.2mm}}
.kf div:last-child{{border:0}}
.kf em{{display:block;font-style:normal;font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:20pt;line-height:1.05}}
.kf span{{display:block;font-size:8.6pt;color:#5A6150;margin-top:1mm;line-height:1.45}}
.kft{{font-size:7.2pt;letter-spacing:.16em;color:#8A4B12;font-weight:600;white-space:nowrap}}
.num{{display:grid;grid-template-columns:9mm 1fr;gap:3mm;align-items:start}}
.num i{{font-style:normal;width:9mm;height:9mm;border-radius:50%;background:#BC6C25;color:#fff;display:flex;align-items:center;justify-content:center;font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:11pt}}
.num p{{font-size:9.2pt}}
.fase{{display:grid;grid-template-columns:7mm 1fr;gap:2.5mm;align-items:baseline;border-bottom:1px solid #eee3d1;padding:1.6mm 0}}
.fase i{{font-style:normal;font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:10.5pt;color:#BC6C25}}
.fase b{{font-size:8.8pt}}.fase span{{font-size:8.6pt;color:#5A6150}}
.cmp{{width:100%;border-collapse:collapse}}
.cmp th{{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:10.5pt;text-align:left;padding:2.6mm 3mm;background:#F6ECDF;color:#8A4B12}}
.cmp td{{padding:2.6mm 3mm;border-bottom:1px solid #eadfcc;vertical-align:top;font-size:9.3pt;line-height:1.45}}
.cmp td b{{display:block}}
strong.mk{{font-weight:600;color:#1B2418;display:inline}}.cmp td span{{display:block;font-size:8.4pt;color:#5A6150}}
.cmp td em{{font-style:normal;font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:14pt}}
.op-img{{position:absolute;left:0;right:0;top:0;height:168mm}}
.op-t{{position:absolute;left:16mm;right:16mm;top:176mm;bottom:14mm;display:grid;grid-template-columns:1fr 70mm;gap:8mm}}
.op-t .pt{{display:inline-block;font-size:7.4pt;letter-spacing:.3em;color:#F6ECDF;background:#BC6C25;padding:1.3mm 3.6mm;transform:skewX(-8deg);font-weight:600}}
.op-img{{border-bottom:1.2mm solid #BC6C25}}
.op-t h1{{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:40pt;line-height:1.02;margin:3mm 0 4mm}}
.idx{{list-style:none}}.idx li{{display:grid;grid-template-columns:8mm 1fr;font-size:8.8pt;padding:1.7mm 0;border-bottom:1px solid #e3d3bd}}
.idx li i{{font-style:normal;font-family:'Fraunces',Georgia,serif;font-weight:600;color:#BC6C25}}
.hm{{display:grid;grid-template-columns:20mm 1fr;gap:3mm;padding:2mm 0;border-bottom:1px solid #eee3d1}}
.hm b{{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:12.5pt;color:#BC6C25}}
.hm p{{font-size:9.2pt;line-height:1.55}}
.fontes{{font-size:7.4pt;color:#7d7869;line-height:1.45}}
.tam{{border-top:2px solid #DDA15E;padding-top:2.5mm}}
.tam .st{{font-size:8.6pt;color:#5A6150;margin:.5mm 0 1.5mm}}
.pc b{{display:block;font-size:7.2pt;letter-spacing:.16em;color:#8A4B12;margin-top:1.4mm}}
.pc i{{display:block;font-style:normal;font-size:9pt;line-height:1.45}}
.ferr .lst li{{font-size:8.4pt;white-space:nowrap}}
.kf4 div{{border-top:2px solid #DDA15E;padding-top:2.5mm}}.kf4 em{{display:block;font-style:normal;font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:19pt;line-height:1.05}}.kf4 span{{display:block;font-size:8.6pt;color:#5A6150;margin-top:1mm;line-height:1.4}}
.cmpct .num p{{font-size:9.2pt;line-height:1.5}}
.esp{{position:relative;height:24mm;margin:0 12mm}}
.esp-bar{{position:absolute;left:0;right:0;top:8mm;height:2mm;border-radius:2mm;background:linear-gradient(90deg,#DDA15E,#8A4B12)}}
.esp-it{{position:absolute;top:5.6mm;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;width:28mm}}
.esp-it i{{display:block;width:6mm;height:6mm;border-radius:50%;background:#fff;border:2px solid #BC6C25;margin-bottom:1.6mm}}
.esp-it b{{font-size:8.2pt;text-align:center;line-height:1.25}}
.esp-l,.esp-r{{position:absolute;top:0;font-size:6.6pt;letter-spacing:.16em;font-weight:600;color:#8A4B12;white-space:nowrap}}.esp-l{{left:-12mm}}.esp-r{{right:-12mm}}
.cv{{background:#141B12}}
.cv .bg{{position:absolute;inset:0}}
.cv .t{{position:absolute;left:18mm;right:22mm;top:16mm;display:flex;flex-direction:column;gap:4mm}}
.cv .brand{{font-size:7.6pt;letter-spacing:.3em;font-weight:600;color:#1B2418}}
.cv .kk{{font-size:7.6pt;letter-spacing:.3em;font-weight:600;color:#8A4B12;margin-top:8mm}}
.cv h1{{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:54pt;line-height:.98;color:#1B2418}}
.cv h1 span{{color:#9C5418}}
.cv .sub{{font-size:11pt;line-height:1.6;color:#1B2418}}
.cv .b{{position:absolute;left:18mm;right:18mm;bottom:16mm;display:flex;flex-direction:column;gap:4mm}}
.cv .tags{{display:flex;flex-wrap:wrap;gap:2mm}}.cv .tags span{{font-size:7.4pt;border:1px solid rgba(242,240,232,.85);border-radius:10mm;padding:1.1mm 3mm;color:#F2F0E8}}
.cv .au{{font-size:8.4pt;letter-spacing:.06em;color:#F2F0E8}}
'''

PAGES = []
def num(): return len(PAGES) + 1
li = lambda xs: '<ul class="lst">' + ''.join(f'<li>{x}</li>' for x in xs) + '</ul>'
def ft(img, pos, h, leg=''):
    l = f'<div class="leg">{leg}</div>' if leg else ''
    return f'<div style="flex:none;position:relative"><div class="ft" style="height:{h}mm"><img src="{IMG}{img}" style="object-position:{pos}"></div>{l}</div>'
def nota(t, txt): return f'<div class="nota"><b class="t">{t}</b><p>{txt}</p></div>'
def pg(sec, corpo):
    PAGES.append(f'<section class="pg"><div class="cab"><span>{CAB} · {sec}</span><span>PÁGINA {num():02d}</span></div><div class="in">{corpo}</div></section>')
def abre(img, pos, parte, titulo, texto, caps):
    idx = ''.join(f'<li><i>{n}</i><span>{t}</span></li>' for n, t in caps)
    PAGES.append(f'''<section class="pg"><div class="op-img"><img src="{IMG}{img}" style="object-position:{pos}"></div>
<div class="op-t"><div><div class="pt">{parte}</div><h1>{titulo}</h1><p style="font-size:10pt">{texto}</p></div>
<div class="areia"><div class="kft" style="margin-bottom:2mm">NESTA PARTE</div><ul class="idx">{idx}</ul></div></div></section>''')


def ft_inteira(img, w, h, leg='', largura='100%'):
    """Foto INTEIRA, sem corte: a moldura toma a proporção da foto (w x h em pixels). Use sempre que a Nica pedir 'não corte'."""
    l = f'<div class="leg">{leg}</div>' if leg else ''
    return f'<div style="flex:none;position:relative"><div class="ft fix" style="width:{largura};aspect-ratio:{w}/{h};box-sizing:border-box;margin:0 auto"><img src="{IMG}{img}" style="object-position:50% 50%"></div>{l}</div>'
def areia(html): return f'<div class="areia">{html}</div>'
def dest(txt, pequeno=False): return f'<div class="dest{" p" if pequeno else ""}">{txt}</div>'
def kick(txt): return f'<div class="kick">{txt}</div>'

def opiniao_html(titulo, intro, passos, msg1, msg2, foto_txt, kicker='A SUA OPINIÃO', serif="'Fraunces',Georgia,serif", foot=True):
    O='#BC6C25'; O2='#DDA15E'; D='#1B2418'; C='#F6ECDF'
    cam='<svg viewBox="0 0 24 24" width="9mm" height="9mm" aria-hidden="true"><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z" fill="none" stroke="#8A4B12" stroke-width="1.4" stroke-linejoin="round"/><circle cx="12" cy="13.2" r="3.4" fill="none" stroke="#8A4B12" stroke-width="1.4"/></svg>'
    ig='<svg viewBox="0 0 24 24" width="5.2mm" height="5.2mm" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="#F6ECDF" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="#F6ECDF" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.1" fill="#F6ECDF"/></svg>'
    passos_html=''.join(
        f'<div style="display:flex;gap:4mm;align-items:flex-start"><div style="flex:none;width:9mm;height:9mm;border-radius:50%;background:{O};color:#fff;display:flex;align-items:center;justify-content:center;font-family:{serif};font-weight:600;font-size:13pt">{i}</div>'
        f'<div><div style="font-family:{serif};font-weight:600;font-size:12.5pt;color:{C};line-height:1.2;margin-bottom:1.2mm">{t}</div><div style="font-size:9.6pt;line-height:1.55;color:#E7DCC8">{d}</div></div></div>'
        for i,(t,d) in enumerate(passos,1))
    bolha=lambda txt: f'<div style="align-self:flex-end;max-width:78%;background:{O};color:#fff;font-size:8.6pt;line-height:1.45;padding:2.4mm 3.2mm;border-radius:4mm 4mm 1mm 4mm">{txt}</div>'
    phone=(f'<div style="width:62mm;flex:none;background:#0F140D;border-radius:9mm;padding:3mm;box-shadow:0 0 0 1.6mm #BC6C25">'
      f'<div style="background:#FBF5EC;border-radius:6.5mm;overflow:hidden;display:flex;flex-direction:column;height:132mm">'
      f'<div style="display:flex;align-items:center;gap:2.4mm;padding:3.2mm 3.6mm;border-bottom:1px solid #E3C49B;background:#fff">'
      f'<div style="width:8mm;height:8mm;border-radius:50%;background:linear-gradient(135deg,{O2},{O});display:flex;align-items:center;justify-content:center">{ig}</div>'
      f'<div><div style="font-weight:700;font-size:8.6pt;color:{D}">vanlifezando</div><div style="font-size:6.8pt;color:#7d7869">Nica &amp; Bruno</div></div></div>'
      f'<div style="flex:1;display:flex;flex-direction:column;gap:2.4mm;padding:4mm 3.4mm;justify-content:flex-end">'
      + bolha(msg1) + bolha(msg2) +
      f'<div style="align-self:flex-end;width:38mm;height:30mm;border-radius:4mm 4mm 1mm 4mm;background:#F0E2CC;border:1.2px dashed #C9A15E;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1mm">{cam}<span style="font-size:7.2pt;color:#8A4B12;font-weight:600">{foto_txt}</span></div>'
      f'<div style="align-self:flex-start;max-width:78%;background:#fff;border:1px solid #E3C49B;color:{D};font-size:8.6pt;line-height:1.45;padding:2.4mm 3.2mm;border-radius:4mm 4mm 4mm 1mm">Que demais! Obrigado por mandar.</div>'
      f'</div><div style="margin:0 3mm 3mm;border:1px solid #E3C49B;border-radius:5mm;padding:2.2mm 3.4mm;font-size:7.6pt;color:#9a9480;background:#fff">Mensagem...</div></div></div>')
    rod=(f'<div style="display:flex;gap:4mm;align-items:flex-start;border-top:1px solid #E3C49B;padding-top:5mm"><div style="font-size:9pt;line-height:1.6;color:#5A6150"><b style="color:{D}">Com a sua permissão.</b> Algumas mensagens podem aparecer no nosso blog e nas redes, sempre com a sua autorização e do jeito que você preferir: com o seu nome, só com o primeiro nome ou sem nome.</div></div>'
         f'<div style="text-align:center;font-family:{serif};font-weight:600;font-size:15pt;color:{O}">Obrigado por fazer parte da nossa estrada!</div>') if foot else ''
    return (f'<div style="display:flex;flex-direction:column;gap:8mm;flex:1">'
      f'<div><div style="font-size:7.2pt;letter-spacing:.22em;font-weight:700;color:{O};margin-bottom:2.5mm">{kicker}</div>'
      f'<div style="font-family:{serif};font-weight:600;font-size:24pt;line-height:1.1;color:{D}">{titulo}</div>'
      f'<p style="margin:4mm 0 0;font-size:10.5pt;line-height:1.65;color:#3d4436;max-width:150mm">{intro}</p></div>'
      f'<div style="background:{D};border-radius:3mm;padding:12mm 10mm;display:flex;gap:10mm;align-items:center">'
      f'<div style="flex:1;display:flex;flex-direction:column;gap:7mm"><div style="font-size:7.2pt;letter-spacing:.22em;font-weight:700;color:{O2}">É RAPIDINHO</div>{passos_html}</div>'
      f'{phone}</div>{rod}</div>')


# ============================ CONTEÚDO ==============================
# CAPA: gerada por capa.py (padrão oficial = capa do DOLOMITAS). Ela grava capa.frag.
if os.path.exists(D + '/capa.frag'):
    PAGES.append('<section class="pg" style="background:#1B2418">' + open(D + '/capa.frag', encoding='utf-8').read().replace('file://' + D + '/img/', IMG) + '</section>')

# SUMÁRIO clicável: preencha CAPITULOS; atualizar_sumario.py grava os números das páginas em sumario.json
CAPITULOS = [('1', 'Primeiro capítulo'), ('2', 'Segundo capítulo')]
SUM = json.load(open(D + '/sumario.json', encoding='utf-8')) if os.path.exists(D + '/sumario.json') else {}
linhas = ''.join(f'<a href="#pg-{SUM.get(n, "")}" style="display:flex;align-items:baseline;gap:2mm;font-size:8.8pt;padding:.75mm 0;border-bottom:1px dotted #E3D3BD;color:inherit;text-decoration:none"><i style="font-style:normal;color:#BC6C25;font-family:Fraunces,Georgia,serif;font-weight:600;width:7mm;flex:none">{n}</i><span style="flex:1">{t}</span><span style="color:#8A4B12">{SUM.get(n, "")}</span></a>' for n, t in CAPITULOS)
pg('SUMÁRIO', f'<h2>Sumário</h2><div>{linhas}</div>')

# ABERTURA DE PARTE (foto no topo, título grande e "NESTA PARTE")
abre('exemplo.jpg', '50% 50%', 'PARTE 1 DE 3', 'Nome da parte', 'Texto curto de abertura da parte.', [('1', 'Primeiro capítulo'), ('2', 'Segundo capítulo')])

# PÁGINA DE CAPÍTULO (o cabeçalho "CAPÍTULO n · NOME" é o que o atualizar_sumario.py procura)
pg('CAPÍTULO 1 · PRIMEIRO CAPÍTULO', f'''<h2>Título do capítulo</h2>
{ft_inteira('exemplo.jpg', 1600, 1200, 'Legenda curta da foto')}
<div class="g2"><div><h3>Subtítulo</h3><p>Texto corrido em Poppins 9,6 pt.</p></div>{areia(dest('Frase de destaque em Fraunces laranja.'))}</div>
{nota('NA NOSSA CONSTRUÇÃO', 'Dica ou experiência real do casal.')}
{li(['Item de lista com bolinha laranja', 'Outro item'])}''')

# PÁGINA "CONTA PRA GENTE" (feedback: pede só pontos positivos, direct do Instagram + foto; nunca inventar depoimentos)
pg('ATÉ A PRÓXIMA', opiniao_html('Conta pra gente o que achou',
 'Saber que o guia ajudou alguém é a nossa maior alegria.',
 [('Chame no nosso direct', 'No Instagram <b style="color:#DDA15E">@vanlifezando</b>.<br>A gente lê todas as mensagens.'),
  ('Conte o que mais ajudou', 'O que ficou mais fácil e o que você mais gostou no guia.'),
  ('Mande uma foto', 'A gente adora ver.')],
 'Oi, Nica e Bruno! Terminei de ler o guia.', 'O que mais me ajudou foi…', 'sua foto'))

# CONTRACAPA (foto em cima, título, frase em cartão areia, "Neste guia" e "Quem escreve")
PAGES.append(f"""<section class="pg">
<div style="position:absolute;left:0;right:0;top:0;height:140mm;overflow:hidden"><img src="{IMG}exemplo.jpg" style="width:100%;height:100%;object-fit:cover"></div>
<div style="position:absolute;left:16mm;right:16mm;top:149mm;bottom:12mm;display:flex;flex-direction:column;gap:8.5mm">
<div><div style="font-size:7.9pt;letter-spacing:.3em;color:#BC6C25;font-weight:600">VANLIFEZANDO · {FAIXA}</div>
<div style="font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:30pt;line-height:1.05;margin-top:2mm;color:#1B2418">{TITULO_1}<br><span style="color:#BC6C25;font-style:italic">{TITULO_2}</span></div></div>
{areia(dest('Frase que resume o guia.', True))}
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8mm"><div><h3>Neste guia</h3>{li(['Ponto 1', 'Ponto 2'])}</div>
<div><h3>Quem escreve</h3><p style="font-size:9pt">Nica e Bruno são um casal brasileiro que mora e viaja de motorhome pela Europa e conta tudo no Vanlifezando.</p>
<div style="margin-top:4mm;font-family:'Fraunces',Georgia,serif;font-size:13pt;color:#BC6C25">Nica & Bruno</div>
<p style="font-size:8.4pt;color:#5A6150;margin-top:1mm">@vanlifezando · vanlifezando.com</p></div></div>
<div style="margin-top:auto;border-top:1px solid #E9E1D2;padding-top:3mm;display:flex;justify-content:space-between;font-size:7.5pt;color:#9A9480;letter-spacing:.12em"><span>{CAB} · {EDICAO}</span><span>VANLIFEZANDO</span></div>
</div></section>""")

# ids de página para o sumário clicável (#pg-05 etc.)
PAGES = [p.replace('<section class="pg"', f'<section id="pg-{i+1:02d}" class="pg"', 1) for i, p in enumerate(PAGES)]
html = f'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>{CAB}</title><style>{CSS}</style></head><body>{"".join(PAGES)}</body></html>'
open(os.path.join(D, 'livro.html'), 'w', encoding='utf-8').write(html)
json.dump({'titulo': f'{TITULO_1.title()} {TITULO_2.lower()} · {FAIXA.capitalize()}', 'capitulos': CAPITULOS}, open(os.path.join(D, 'livro_meta.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print('páginas', len(PAGES))

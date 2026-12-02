# Modelo de e-book Vanlifezando

Kit para fazer um guia novo no mesmo padrão dos guias "Do Zero à Estrada", "Elétrica sem mistério" e "DOLOMITAS sem perrengue".
Branch `ebook-modelo` do repo `grideek-mkt/vanlifezando-site`. Só modelo: sem textos nem fotos dos guias à venda.

## Arquivos
- `capa.py` — capa oficial (modelo DOLOMITAS): foto + degradês "assados" numa imagem só, painel lateral com 7 ícones, título em 2 linhas, faixa laranja, subtítulo. Grava `img/capa-fundo.jpg`, `capa.frag` e a prévia `Capa.png`.
- `livro.py` — CSS do padrão, funções prontas (`pg`, `abre`, `ft`, `ft_inteira`, `areia`, `dest`, `nota`, `li`, `kick`, `opiniao_html`) e as páginas fixas: capa, sumário clicável, abertura de parte, página de capítulo, "Conta pra gente o que achou" e contracapa. Gera `livro.html`.
- `render.py` — gera o PDF com Chromium (Playwright): ajusta o tamanho das fotos para cada página caber, padroniza 20 px abaixo das legendas, mede o tamanho que cada foto precisa (`needs.json`), põe marcadores e título no PDF.
- `atualizar_sumario.py` — lê o PDF e grava a página de cada capítulo (`sumario.json`, `marcadores.json`).
- `otimizar_imagens.py` — cria `img_web/` com cada foto no tamanho certo (200 dpi), melhoria leve (contraste 1,05, cor 1,06, nitidez suave) e JPEG 85.
- `foto.py` — cobrir placa, nivelar foto torta, medir foto.
- `fraunces-latin-600-normal.woff2` — fonte dos títulos (Poppins vem do sistema/Google Fonts).

## Gerar o PDF
```
python3 capa.py                                   # só quando mudar a capa
python3 livro.py && python3 render.py /tmp/t.pdf  # 1ª passada: mede as fotos
python3 atualizar_sumario.py /tmp/t.pdf           # quando mudar o número de páginas
python3 otimizar_imagens.py                       # fotos leves e melhoradas
IMGDIR=img_web python3 livro.py && python3 render.py Nome-do-Guia_Vanlifezando.pdf
```
Requisitos: Python 3 com Pillow, playwright, pypdf; poppler-utils (pdfinfo, pdftotext).

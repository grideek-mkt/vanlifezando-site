# Vanlifezando: ferramentas do site (branch `ferramentas`)

Este branch NÃO é publicado (a Hostinger publica só o `main`). Aqui ficam os scripts que geram o site.

## O que é cada arquivo
- `src/vlz.js` — runtime do site (template, eventos, efeitos de rolagem com fallback para Safari). Vai para `assets/js/vlz.js`.
- `build/build.js` — lê as páginas `.dc.html` do protótipo (artifact Design), troca `/_blob/<id>` por imagens WebP, gera `index.html` de cada página com SEO (canonical, OG, JSON-LD), `sitemap.xml` e pré-renderiza com Playwright.
- `build/imgs.py` — baixa/converte as imagens do protótipo em WebP (≤300KB) com nomes descritivos e grava `imgmap.json`.
- `build/serve.sh` — servidor local na porta 8765 para testar `out/`.
- `padrao/aplicar.py` — injeta o bloco CSS "PADRAO LEITURA" (entre `/* ===== PADRAO LEITURA (inicio) ===== */` e `(fim)`) em Vida, Sobre, Contato, Privacidade e Cookies.
- `dados/imgmap.json` — mapa id do blob → nome do arquivo WebP. `dados/ids.txt` — lista de blobs usados.
- `test/` — testes de interação (`i.js`), fallback Safari (`fx.js`) e geral (`t.js`).

- `build/publicar.sh` — gera, valida (SEO + testes) e, com `--push`, publica no `main`. Problema crítico bloqueia.
- `conteudo/paginas.json` — fonte única dos metadados de SEO de cada página. `conteudo/site.json` — dados do site, estatísticas (desligadas), verificações. `conteudo/redirecionamentos.json` — 301. `conteudo/htaccess.base` — base do `.htaccess`.
- `seo/validar.js` (técnico, bloqueia), `seo/artigo.js` (editorial, só avisa), `seo/performance.js` (LCP/CLS).
- `dados/datas.json` — datas de publicação/atualização por página (o build atualiza sozinho; copiar para `<S>/site/datas.json`).
- Regras permanentes: `CLAUDE.md`.

## Como refazer o site numa sessão nova
1. Baixar os arquivos do artifact Design (https://claude.ai/artifact/QjphKWt6rhRSmbuPcuism2) com Artifact `read` (paths `*.dc.html` + blobs usados).
2. Montar a pasta de trabalho `<S>/site/` com `build/`, `src/`, `test/`, `conteudo/`, `seo/` deste branch e `imgmap.json`, `ids.txt`, `datas.json` de `dados/`. Passar os caminhos por variável: `VLZ_S=<S> VLZ_P=<pasta das .dc.html>` (ou ajustar os padrões no topo de `build/build.js`, `build/publicar.sh` e `aplicar.py`).
3. `bash build/publicar.sh` (gera + valida + testa) e, autorizado, `bash build/publicar.sh --push`.

Páginas oficiais: Main (início), PostCores (Dolomitas), VidaNaEstradaB, Sobre, Contato, Privacidade, Cookies.

# Vanlifezando: regras permanentes do site

Blog estático (sem WordPress) em https://vanlifezando.com. Fonte das páginas: artifact Design
https://claude.ai/artifact/QjphKWt6rhRSmbuPcuism2 (`<Chave>.dc.html`). Este branch (`ferramentas`) tem os scripts; o `main`
tem só o site gerado, que a Hostinger publica a cada push. Detalhes: README.md e o doc do projeto `claude/blog-como-editar.md`.

## Regras obrigatórias de SEO e publicação
1. **Publicar só por `bash build/publicar.sh --push`.** Ele gera o site, roda `seo/validar.js` e os testes; um problema
   CRÍTICO bloqueia o push. Nunca copiar `out/` para o `main` à mão sem passar pela validação.
2. **Deploy no `main` só com autorização da Nica** para mudanças de SEO/estrutura. Correções de conteúdo e visual que ela
   pediu podem ser publicadas direto (regra dela: aplicar sem mandar código para aprovação).
3. **Metadados de cada página vivem só em `conteudo/paginas.json`** (título SEO, descrição, palavra-chave, autor real,
   data de publicação, categoria, indexação, imagem de compartilhamento). Não espalhar metadados pelo build.js.
4. **Artigo novo** = página nova no protótipo + entrada em `conteudo/paginas.json` com `tipo: "artigo"` + link para ela
   a partir de outra página (home/menu/artigos). Sitemap, feed RSS, canonical, Open Graph, Twitter, JSON-LD
   (BlogPosting, BreadcrumbList, Organization, Person) e datas saem sozinhos. Página sem link de outra página = órfã = bloqueia.
5. **Endereços (slug) publicados não mudam.** Se precisar mudar, adicionar o 301 em `conteudo/redirecionamentos.json`.
6. **Canonical sempre `https://vanlifezando.com/<slug>/`** (sem www, com barra no fim). A validação confere.
7. **noindex legítimo:** Política de privacidade, Política de cookies e 404. Não tirar; não pôr noindex em página pública.
8. **Dados estruturados só com informação verdadeira.** Nada de avaliações, notas, preços, FAQs ou autores inventados.
   Autor = pessoa real (Nica, Bruno ou "Nica e Bruno"). Nunca inventar depoimentos.
9. **Palavras-chave** servem para planejamento editorial (relatório `seo/artigo.js`); não existe meta keywords e não se
   repete palavra-chave à força. Não inventar volume de busca: só citar números com fonte.
10. **Sem dependências pagas ou mensalidades** sem autorização. Estatísticas (GA4/Clarity) só ligam em `conteudo/site.json`
    e exigem antes atualizar as políticas de privacidade e de cookies (a validação bloqueia se não).
11. **Não alterar o design** ao mexer em SEO. Tom de voz: português do Brasil, primeira pessoa do casal, direto e real.
12. Fora do site: valor de seguro, quilometragem, planta/medidas da van, peso/altura, cronograma da obra.
    Placas de veículo sempre cobertas nas fotos.

## Comandos
- `bash build/publicar.sh` — gera e valida, sem publicar. `--push` publica.
- `node seo/validar.js out` — validação técnica (crítico bloqueia).
- `node seo/artigo.js <slug>` ou `--todos` — relatório editorial (prévia no Google, palavra-chave, legibilidade, links).
- `node seo/performance.js` — LCP/CLS no celular (com `build/serve.sh` rodando).

## Skills
Para tarefas de SEO e publicação use as skills `vanlifezando-technical-seo`, `vanlifezando-article-seo`,
`vanlifezando-seo-audit` e `vanlifezando-publish-article`, se estiverem instaladas.

// Vanlifezando — relatório editorial de SEO de uma página (estilo Yoast/Rank Math, sem nota "mágica").
// Uso: node seo/artigo.js <slug>   (ex.: dolomitas-de-motorhome)   ou   node seo/artigo.js --todos
// Lê o HTML gerado (out/) e os metadados (conteudo/paginas.json). Só AVISA: não bloqueia a publicação.
// Palavras-chave vêm do planejamento editorial; o script não inventa volume de busca.
const fs = require('fs'), path = require('path');
const BASE = path.join(__dirname, '..'), OUT = path.join(BASE, 'out'), SITE = 'https://vanlifezando.com';
const META = JSON.parse(fs.readFileSync(path.join(BASE, 'conteudo/paginas.json'), 'utf8')); delete META._leia;
const dec = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'");
const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const texto = h => dec(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const silabas = w => { const m = semAcento(w).replace(/[^a-z]/g, '').match(/[aeiouy]+/g); return Math.max(1, m ? m.length : 1); };

function relatorio(chave) {
  const m = META[chave]; const slug = m.slug; const f = path.join(OUT, slug, 'index.html');
  const h = fs.readFileSync(f, 'utf8');
  const corpo = h.split('id="vlz"')[1].split('<script type="application/json"')[0];
  const main = (corpo.match(/<main\b[\s\S]*<\/main>/) || [corpo])[0];
  const title = dec((h.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
  const desc = dec((h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
  const url = SITE + '/' + (slug ? slug + '/' : '');
  const h1 = texto((main.match(/<h1\b[\s\S]*?<\/h1>/) || [''])[0]);
  const subt = [...main.matchAll(/<h([2-3])\b[\s\S]*?<\/h\1>/g)].map(x => texto(x[0]));
  const txt = texto(main); const palavras = txt.split(/\s+/).filter(w => /[A-Za-zÀ-ú]/.test(w));
  const frases = txt.split(/[.!?…]+(?:\s|$)/).filter(x => x.trim().split(/\s+/).length > 2);
  const kw = m.palavra_chave ? semAcento(m.palavra_chave) : null;
  const tem = s => kw && semAcento(s).includes(kw);
  const ok = [], melhorar = [], linhas = [];
  const chk = (cond, bom, ruim, peso = 1) => { (cond ? ok : melhorar).push({ t: cond ? bom : ruim, peso }); };
  // título e descrição (aproximação da largura no Google: ~600 px ≈ 60 caracteres; descrição ~155)
  chk(title.length >= 30 && title.length <= 60, `Título com ${title.length} caracteres`, `Título com ${title.length} caracteres: o Google costuma cortar depois de ~60`);
  chk(desc.length >= 120 && desc.length <= 160, `Descrição com ${desc.length} caracteres`, `Descrição com ${desc.length} caracteres (ideal 120–160)`);
  if (kw) {
    chk(tem(title), 'Palavra-chave no título', 'A palavra-chave principal não aparece no título', 2);
    chk(tem(desc), 'Palavra-chave na descrição', 'A palavra-chave principal não aparece na descrição');
    chk(tem(h1), 'Palavra-chave no H1', 'A palavra-chave principal não aparece no H1 (título da página)');
    chk(semAcento(slug).includes(kw.split(' ').filter(x => x.length > 3)[0] || kw), 'Endereço (slug) relacionado à palavra-chave', 'O endereço não tem relação com a palavra-chave (não mude endereço publicado sem redirecionamento)');
    chk(tem(palavras.slice(0, 150).join(' ')), 'Palavra-chave nas primeiras 150 palavras', 'A palavra-chave não aparece no começo do texto');
    chk(subt.some(tem), 'Palavra-chave em pelo menos um subtítulo (H2/H3)', 'Nenhum subtítulo usa a palavra-chave');
    const n = (semAcento(txt).match(new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
    const dens = n * kw.split(' ').length / Math.max(1, palavras.length) * 100;
    chk(dens <= 2.5, `Densidade da palavra-chave ${dens.toFixed(2)}% (sem excesso)`, `Densidade ${dens.toFixed(2)}%: parece repetitivo, reduza`);
    for (const s of (m.secundarias || [])) linhas.push(`- secundária "${s}": ${semAcento(txt).includes(semAcento(s)) ? 'aparece no texto' : 'não aparece no texto'}`);
  } else melhorar.push({ t: 'Sem palavra-chave principal em conteudo/paginas.json', peso: 1 });
  // conteúdo e legibilidade (Flesch adaptado ao português, Martins et al., 1996)
  const asl = palavras.length / Math.max(1, frases.length), asw = palavras.reduce((a, w) => a + silabas(w), 0) / Math.max(1, palavras.length);
  const flesch = Math.round(248.835 - 1.015 * asl - 84.6 * asw);
  const nivel = flesch >= 75 ? 'muito fácil' : flesch >= 50 ? 'fácil' : flesch >= 25 ? 'difícil' : 'muito difícil';
  if (m.tipo === 'artigo') chk(palavras.length >= 600, `${palavras.length} palavras`, `Só ${palavras.length} palavras: artigos curtos raramente respondem bem a uma busca`);
  if (palavras.length >= 150) chk(flesch >= 50, `Legibilidade ${flesch} (${nivel})`, `Legibilidade ${flesch} (${nivel}): frases mais curtas e palavras mais simples ajudam`);
  const longas = frases.filter(f => f.trim().split(/\s+/).length > 25).length;
  if (frases.length >= 10) chk(longas / Math.max(1, frases.length) <= 0.25, `${longas} de ${frases.length} frases com mais de 25 palavras`, `${longas} de ${frases.length} frases com mais de 25 palavras (ideal até 25%)`);
  // estrutura
  const hs = [...corpo.matchAll(/<h([1-6])\b/g)].map(x => +x[1]); let pulo = false; for (let i = 1; i < hs.length; i++) if (hs[i] > hs[i - 1] + 1) pulo = true;
  chk(hs.filter(x => x === 1).length === 1, 'Um único H1', `${hs.filter(x => x === 1).length} H1 na página`, 2);
  chk(!pulo, 'Subtítulos em ordem (sem pular níveis)', 'Subtítulos pulam nível (ex.: H2 → H4)');
  // imagens
  const imgs = main.match(/<img\b[^>]*>/g) || []; const semAlt = imgs.filter(i => !/alt="[^"]+"/.test(i));
  chk(!semAlt.length, `${imgs.length} imagens, todas com texto alternativo`, `${semAlt.length} de ${imgs.length} imagens sem texto alternativo`);
  // links
  const hrefs = [...main.matchAll(/<a\b[^>]*href="([^"#]+)"/g)].map(x => new URL(dec(x[1]), url));
  const internos = new Set(hrefs.filter(u => u.origin === SITE && u.pathname !== new URL(url).pathname).map(u => u.pathname));
  const externos = new Set(hrefs.filter(u => u.origin !== SITE && /^https?:/.test(u.protocol)).map(u => u.href));
  chk(internos.size >= 2, `${internos.size} links internos para outras páginas`, `Só ${internos.size} link(s) interno(s) no conteúdo`);
  // sugestões de links internos: outras páginas cujas palavras-chave aparecem neste texto, sem link ainda
  const sug = [];
  for (const [k2, m2] of Object.entries(META)) { if (k2 === chave || m2.indexar === false || !m2.palavra_chave) continue;
    const alvo = '/' + (m2.slug ? m2.slug + '/' : ''); if (internos.has(alvo)) continue;
    const termos = [m2.palavra_chave, ...(m2.secundarias || [])].filter(t => semAcento(txt).includes(semAcento(t)));
    if (termos.length) sug.push(`- linkar para ${alvo} no trecho que fala de "${termos[0]}"`);
    else if (m2.tipo === 'artigo' && m.tipo === 'artigo') sug.push(`- considerar um link para o artigo ${alvo} ("${m2.palavra_chave}") onde fizer sentido no texto`); }
  const pts = ok.reduce((a, x) => a + x.peso, 0), tot = pts + melhorar.reduce((a, x) => a + x.peso, 0);
  const nota = Math.round(pts / tot * 100);
  const corte = (s, n) => s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + ' …' : s;
  return [`# ${title}`, `Endereço: ${url}`, `Pontuação indicativa: ${nota}/100 (${ok.length} ok, ${melhorar.length} a melhorar)`, '',
    '## Prévia aproximada no Google', '```', 'vanlifezando.com › ' + (slug || ''), corte(title, 60), corte(desc, 158), '```', '',
    '## A melhorar', ...(melhorar.length ? melhorar.map(x => '- ' + x.t) : ['- nada']), '', '## Ok', ...ok.map(x => '- ' + x.t), '',
    '## Palavras-chave', `- principal: ${m.palavra_chave || '—'}`, ...linhas, '',
    '## Sugestões de links internos', ...(sug.length ? sug : ['- nenhuma nova']), '',
    `## Números`, `- ${palavras.length} palavras, ${frases.length} frases, ${(asl).toFixed(1)} palavras por frase`, `- ${imgs.length} imagens, ${internos.size} links internos, ${externos.size} links externos`,
    `- H2/H3: ${subt.length}`, ''].join('\n');
}
const arg = process.argv[2];
const chaves = arg === '--todos' ? Object.keys(META).filter(k => META[k].indexar !== false) : Object.keys(META).filter(k => META[k].slug === (arg || '').replace(/^\/|\/$/g, ''));
if (!chaves.length) { console.error('uso: node seo/artigo.js <slug> | --todos'); process.exit(2); }
fs.mkdirSync(path.join(BASE, 'seo/relatorios'), { recursive: true });
for (const k of chaves) { const r = relatorio(k); console.log(r); fs.writeFileSync(path.join(BASE, 'seo/relatorios', (META[k].slug || 'inicio') + '.md'), r); }

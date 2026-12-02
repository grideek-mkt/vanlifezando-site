// Vanlifezando — validação técnica de SEO do site gerado (pasta out/).
// Uso: node seo/validar.js [pasta]   → sai com código 1 se houver problema CRÍTICO (bloqueia a publicação).
const fs = require('fs'), path = require('path');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'out'));
const SITE = 'https://vanlifezando.com';
const NOINDEX_OK = new Set(['/politica-de-privacidade/', '/politica-de-cookies/', '/404.html']);
const crit = [], aviso = [], info = [];
const C = (p, m) => crit.push(`${p}: ${m}`), A = (p, m) => aviso.push(`${p}: ${m}`);

function walk(d, acc = []) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); const st = fs.statSync(p);
  if (st.isDirectory()) { if (!['assets'].includes(f)) walk(p, acc); } else if (f.endsWith('.html')) acc.push(p); } return acc; }
const urlDe = f => { const r = '/' + path.relative(OUT, f).replace(/\\/g, '/'); return r.endsWith('/index.html') ? r.slice(0, -10) : r; };
const attr = (tag, a) => { const m = tag.match(new RegExp(`\\b${a}="([^"]*)"`)); return m ? m[1] : null; };
const metaN = (h, n) => { const m = h.match(new RegExp(`<meta[^>]+(?:name|property)="${n}"[^>]*>`)); return m ? attr(m[0], 'content') : null; };
const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'");

const files = walk(OUT); const pages = {};
for (const f of files) {
  const h = fs.readFileSync(f, 'utf8'); const u = urlDe(f);
  const corpo = h.includes('id="vlz"') ? h.split('id="vlz"')[1].split('<script type="application/json"')[0] : (h.split('<body')[1] || '');
  pages[u] = { f, h, corpo };
}
const titulos = {}, descs = {};
for (const [u, p] of Object.entries(pages)) {
  const { h, corpo } = p;
  const robots = (metaN(h, 'robots') || '').toLowerCase(); p.noindex = robots.includes('noindex');
  if (p.noindex && !NOINDEX_OK.has(u)) C(u, `página pública marcada como noindex ("${robots}")`);
  if (!p.noindex && NOINDEX_OK.has(u)) C(u, 'página privada SEM noindex');
  const t = (h.match(/<title>([\s\S]*?)<\/title>/) || [])[1]; p.title = t && decode(t.trim());
  if (!t) C(u, 'sem <title>'); else { (titulos[p.title] ||= []).push(u); if (!p.noindex && (p.title.length < 25 || p.title.length > 65)) A(u, `title com ${p.title.length} caracteres (ideal 30–60)`); }
  const d = metaN(h, 'description'); p.desc = d && decode(d);
  if (!d && !p.noindex) C(u, 'sem meta description'); else if (d) { (descs[p.desc] ||= []).push(u); if (!p.noindex && (p.desc.length < 70 || p.desc.length > 165)) A(u, `description com ${p.desc.length} caracteres (ideal 120–160)`); }
  if (!/<html[^>]+lang="pt-BR"/.test(h)) A(u, 'sem lang="pt-BR"');
  if (!/<meta name="viewport"/.test(h)) C(u, 'sem meta viewport (mobile)');
  if (u === '/404.html') continue;
  const can = (h.match(/<link rel="canonical" href="([^"]+)"/) || [])[1]; p.canonical = can;
  const esperado = SITE + u;
  if (!can) C(u, 'sem canonical'); else if (can !== esperado) C(u, `canonical errada: ${can} (esperado ${esperado})`);
  if (!p.noindex) {
    for (const k of ['og:title', 'og:description', 'og:url', 'og:image', 'twitter:card']) if (!metaN(h, k)) A(u, `sem ${k}`);
    if (metaN(h, 'og:url') && metaN(h, 'og:url') !== can) A(u, 'og:url diferente da canonical');
  }
  // headings
  const hs = [...corpo.matchAll(/<h([1-6])\b/g)].map(m => +m[1]);
  const n1 = hs.filter(x => x === 1).length;
  if (n1 === 0) C(u, 'sem <h1>'); else if (n1 > 1) A(u, `${n1} <h1> (o ideal é 1)`);
  for (let i = 1; i < hs.length; i++) if (hs[i] > hs[i - 1] + 1) { A(u, `heading pula nível: h${hs[i - 1]} → h${hs[i]}`); break; }
  // imagens
  const imgs = corpo.match(/<img\b[^>]*>/g) || [];
  const semAlt = imgs.filter(i => attr(i, 'alt') === null);
  if (semAlt.length) A(u, `${semAlt.length} imagem(ns) sem alt`);
  p.imgs = imgs.length;
  // links internos
  p.links = new Set();
  for (const m of corpo.matchAll(/<a\b[^>]*href="([^"]+)"/g)) {
    let href = decode(m[1]); if (/^(mailto:|tel:|javascript:)/.test(href)) continue;
    let abs; try { abs = new URL(href, SITE + u); } catch { C(u, `link inválido: ${href}`); continue; }
    if (abs.origin !== SITE) { if (/^https?:\/\/(www\.)?vanlifezando\.com/.test(abs.href) && abs.origin !== SITE) A(u, `link com domínio não canónico: ${href}`); continue; }
    const alvo = abs.pathname;
    if (alvo !== u) p.links.add(alvo);
    const arq = path.join(OUT, alvo.endsWith('/') ? alvo + 'index.html' : alvo);
    if (!fs.existsSync(arq)) C(u, `link interno quebrado: ${href}`);
    else if (abs.hash && alvo === u && abs.hash.length > 1) { const id = decodeURIComponent(abs.hash.slice(1)); if (id !== 'preferencias-cookies' && !corpo.includes(`id="${id}"`)) A(u, `âncora inexistente: ${abs.hash}`); }
  }
  // JSON-LD
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let j; try { j = JSON.parse(m[1]); } catch (e) { C(u, 'JSON-LD inválido: ' + e.message); continue; }
    for (const o of [].concat(j)) {
      const tp = o['@type'];
      if (tp === 'BlogPosting' || tp === 'Article') for (const k of ['headline', 'datePublished', 'dateModified', 'author', 'image', 'publisher', 'mainEntityOfPage'])
        if (!o[k]) C(u, `${tp} sem ${k}`);
      if (tp === 'BlogPosting' && o.headline && o.headline.length > 110) A(u, 'headline com mais de 110 caracteres');
      if (tp === 'BreadcrumbList' && !(o.itemListElement || []).length) C(u, 'BreadcrumbList vazio');
      if ((o.url || o.mainEntityOfPage) && typeof (o.url || o.mainEntityOfPage) === 'string' && tp !== 'Organization' && tp !== 'WebSite' && (o.url || o.mainEntityOfPage) !== can) A(u, `${tp}: url diferente da canonical`);
    }
    p.ld = true;
  }
  if (!p.noindex && !p.ld) A(u, 'sem dados estruturados (JSON-LD)');
}
for (const [t, us] of Object.entries(titulos)) if (us.length > 1) C(us.join(', '), `title duplicado: "${t}"`);
for (const [t, us] of Object.entries(descs)) if (us.length > 1) A(us.join(', '), 'meta description duplicada');
// páginas órfãs (nenhuma outra página aponta para ela)
const publicas = Object.entries(pages).filter(([u, p]) => !p.noindex && u !== '/404.html').map(([u]) => u);
for (const u of publicas) if (u !== '/' && !Object.entries(pages).some(([o, p]) => o !== u && p.links && p.links.has(u))) C(u, 'página órfã: nenhuma página do site tem link para ela');
// sitemap
const smF = path.join(OUT, 'sitemap.xml');
if (!fs.existsSync(smF)) C('sitemap.xml', 'não existe'); else {
  const sm = fs.readFileSync(smF, 'utf8'); const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  const lms = [...sm.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m => m[1]);
  if (!sm.startsWith('<?xml')) C('sitemap.xml', 'XML sem cabeçalho');
  if (new Set(locs).size !== locs.length) C('sitemap.xml', 'URL repetida');
  if (lms.length !== locs.length) A('sitemap.xml', 'há URLs sem lastmod');
  for (const l of lms) if (!/^\d{4}-\d{2}-\d{2}/.test(l) || l > new Date().toISOString().slice(0, 10)) C('sitemap.xml', `lastmod inválido: ${l}`);
  if (new Set(lms).size === 1 && lms.length > 3) A('sitemap.xml', 'todas as páginas com a mesma lastmod');
  for (const l of locs) { const u = l.replace(SITE, ''); if (!l.startsWith(SITE + '/')) C('sitemap.xml', `URL fora do domínio canónico: ${l}`);
    else if (!pages[u]) C('sitemap.xml', `URL sem página: ${l}`); else if (pages[u].noindex) C('sitemap.xml', `URL noindex no sitemap: ${l}`); else if (pages[u].canonical !== l) C('sitemap.xml', `URL não canónica: ${l}`); }
  for (const u of publicas) if (!locs.includes(SITE + u)) C(u, 'página indexável fora do sitemap');
  info.push(`sitemap: ${locs.length} URLs`);
}
// robots.txt
const rb = fs.existsSync(path.join(OUT, 'robots.txt')) ? fs.readFileSync(path.join(OUT, 'robots.txt'), 'utf8') : null;
if (!rb) C('robots.txt', 'não existe'); else {
  if (/^Disallow:\s*\/\s*$/m.test(rb)) C('robots.txt', 'bloqueia o site inteiro');
  if (!rb.includes(`Sitemap: ${SITE}/sitemap.xml`)) A('robots.txt', 'sem a linha Sitemap');
}
// feed
const fd = path.join(OUT, 'feed.xml');
if (!fs.existsSync(fd)) A('feed.xml', 'não existe'); else { const x = fs.readFileSync(fd, 'utf8'); for (const m of x.matchAll(/<link>([^<]+)<\/link>/g)) { const u = m[1].replace(SITE, ''); if (u !== '/' && !pages[u]) C('feed.xml', `item sem página: ${m[1]}`); } }
// .htaccess
const ht = fs.existsSync(path.join(OUT, '.htaccess')) ? fs.readFileSync(path.join(OUT, '.htaccess'), 'utf8') : '';
if (!/RewriteRule \^ https:\/\/vanlifezando\.com/.test(ht)) C('.htaccess', 'sem redirecionamento para https sem www');
if (!/ErrorDocument 404/.test(ht)) A('.htaccess', 'sem página 404 própria');
// estatísticas x políticas: não publicar GA4/Clarity com a política dizendo que o site não usa estatísticas
try { const conf = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'conteudo/site.json'), 'utf8'));
  const priv = pages['/politica-de-privacidade/']; const ck = pages['/politica-de-cookies/'];
  if ((conf.ga4 || conf.clarity)) {
    if (priv && /não usa nenhuma ferramenta de estatística/.test(priv.h)) C('/politica-de-privacidade/', 'GA4/Clarity ligados em site.json, mas a política diz que o site não usa estatísticas: atualize as políticas antes');
    if (ck && /não usamos cookies opcionais|Estatísticas:<\/strong> hoje não usamos/.test(ck.h)) C('/politica-de-cookies/', 'GA4/Clarity ligados, mas a política de cookies diz que não há estatísticas');
    if (ck && !/#preferencias-cookies/.test(ck.h)) C('/politica-de-cookies/', 'sem o link para mudar as preferências de cookies');
    if (!Object.values(pages).some(p => p.h.includes("vlz-consent"))) C('site', 'GA4/Clarity ligados sem o aviso de consentimento');
  } else if (Object.values(pages).some(p => /googletagmanager\.com\/gtag|clarity\.ms\/tag/.test(p.h) && !p.h.includes('vlz-consent'))) C('site', 'script de estatística carregado sem consentimento');
} catch (e) { A('site.json', 'não foi possível ler: ' + e.message); }
// redirecionamentos: destino precisa existir
try { const R = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'conteudo/redirecionamentos.json'), 'utf8')).lista || [];
  for (const r of R) { if (!pages[r.para]) C('redirecionamentos', `${r.de} → ${r.para}: destino não existe`); if (pages[r.de]) C('redirecionamentos', `${r.de} ainda existe como página: o redirecionamento nunca vai funcionar`);
    if (!ht.includes(r.de.replace(/^\//, ''))) C('.htaccess', `redirecionamento ${r.de} não foi escrito`); } } catch {}
// resultado
const rel = [`VALIDAÇÃO SEO · ${Object.keys(pages).length} páginas · ${new Date().toISOString().slice(0, 16)}`, ...info,
  `\nCRÍTICOS (${crit.length})`, ...crit.map(x => '  ✗ ' + x), `\nAVISOS (${aviso.length})`, ...aviso.map(x => '  ! ' + x)].join('\n');
console.log(rel);
if (process.env.SEO_RELATORIO) fs.writeFileSync(process.env.SEO_RELATORIO, rel + '\n');
process.exit(crit.length ? 1 : 0);

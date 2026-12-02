const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const S = process.env.VLZ_S || '/tmp/claude-0/-home-claude/6344f15e-4e1e-5e43-ac0a-3b0b502f3398/scratchpad';
const P = process.env.VLZ_P || S + '/artifact-files/c03cd219-c812-44cf-a76e-7511f3f51109/project';
const OUT = S + '/site/out';
const VER = require('crypto').createHash('md5').update(fs.readFileSync(S + '/site/src/vlz.js')).digest('hex').slice(0, 8);
const SITE = 'https://vanlifezando.com';
const IMG = JSON.parse(fs.readFileSync(S + '/site/imgmap.json', 'utf8'));
// datas de publicação e de última mudança real de cada página (o sitemap e o Google usam isto)
const DATAS_F = S + '/site/datas.json';
const DATAS = fs.existsSync(DATAS_F) ? JSON.parse(fs.readFileSync(DATAS_F, 'utf8')) : {};
const HOJE = new Date().toISOString().slice(0, 10);
let SAME;
// estatísticas (GA4 / Microsoft Clarity): só existem se tiverem ID em conteudo/site.json, e só carregam depois do "Aceitar"
const _c = JSON.parse(fs.readFileSync(S + '/site/conteudo/site.json', 'utf8'));
const CONSENT = (_c.ga4 || _c.clarity) ? `<script>(function(){var K='vlz-consent',ga=${JSON.stringify(_c.ga4 || '')},cl=${JSON.stringify(_c.clarity || '')};
function load(){if(ga){var s=document.createElement('script');s.async=1;s.src='https://www.googletagmanager.com/gtag/js?id='+ga;document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',ga,{anonymize_ip:true});}
if(cl){(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,'clarity','script',cl);}}
function get(){try{return localStorage.getItem(K)}catch(e){return null}}function set(v){try{localStorage.setItem(K,v)}catch(e){}}
function bar(){var d=document.createElement('div');d.id='vlz-cookies';d.setAttribute('role','dialog');d.setAttribute('aria-label','Cookies');
d.innerHTML='<p>Usamos cookies de estatística (${[_c.ga4 && 'Google Analytics', _c.clarity && 'Microsoft Clarity'].filter(Boolean).join(' e ')}) só se você aceitar. <a href="/politica-de-cookies/">Saiba mais</a></p><div><button data-v="nao">Recusar</button><button data-v="sim">Aceitar</button></div>';
d.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:0 auto;background:#141B12;color:#F6ECDF;border:1px solid rgba(221,161,94,.55);border-radius:14px;padding:14px 16px;font:14px/1.45 Montserrat,system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.35)';
d.querySelector('p').style.margin='0 0 10px';d.querySelector('a').style.color='#DDA15E';var bs=d.querySelectorAll('button');for(var i=0;i<bs.length;i++){bs[i].style.cssText='margin-right:8px;min-height:44px;padding:0 18px;border-radius:999px;font:700 14px Montserrat,system-ui,sans-serif;cursor:pointer;'+(bs[i].dataset.v==='sim'?'background:#DDA15E;color:#141B12;border:0':'background:transparent;color:#F6ECDF;border:1px solid rgba(246,236,223,.4)');
bs[i].onclick=function(){var antes=get();set(this.dataset.v);d.remove();if(this.dataset.v==='sim')load();else if(antes==='sim'){document.cookie.split(';').forEach(function(x){var k=x.split('=')[0].trim();if(/^(_ga|_cl|CLID|MUID)/.test(k)){['',location.hostname,'.'+location.hostname.replace(/^www\\./,'')].forEach(function(dm){document.cookie=k+'=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'+(dm?'; domain='+dm:'');});}});location.reload();}};}document.body.appendChild(d);}
window.vlzCookies=function(){var v=document.getElementById('vlz-cookies');if(v)v.remove();bar();};document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href$="#preferencias-cookies"]');if(a){e.preventDefault();window.vlzCookies();}},true);
var v=get();if(v==='sim')load();else if(!v){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bar);else bar();}})();</script>
` : '';

// metadados de SEO: fonte única em conteudo/paginas.json (ver o campo _leia de lá)
const CONF = JSON.parse(fs.readFileSync(S + '/site/conteudo/site.json', 'utf8'));
const META = JSON.parse(fs.readFileSync(S + '/site/conteudo/paginas.json', 'utf8')); delete META._leia;
const PAGES = {};
for (const [k, m] of Object.entries(META)) PAGES[k] = { dir: m.slug, title: m.titulo_seo || undefined, desc: m.descricao, tipo: m.tipo,
  type: m.tipo === 'artigo' ? 'article' : undefined, noindex: m.indexar === false, autor: m.autor, publicado: m.publicado, categoria: m.categoria,
  palavra: m.palavra_chave, imagem: m.imagem, imagemAlt: m.imagem_alt, ogTitle: m.og_titulo, ogDesc: m.og_descricao };


function between(s, a, b) { const i = s.indexOf(a); if (i < 0) return ''; const j = s.indexOf(b, i + a.length); return s.slice(i + a.length, j); }
function escAttr(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
function jsonSafe(o) { return JSON.stringify(o).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029'); }

function rewrite(txt, depth) {
  const up = depth ? '../' : '';
  txt = txt.replace(/\/_blob\/([0-9a-f]{32})/g, (m, id) => { if (!IMG[id]) throw new Error('img ' + id); return up + 'assets/img/' + IMG[id]; });
  txt = txt.replace(new RegExp('\\b(' + Object.keys(PAGES).join('|') + ')\\.dc\\.html', 'g'), (m, k) => {
    const d = PAGES[k].dir; return d ? up + d + '/' : (depth ? '../' : './');
  });
  return txt;
}

(async () => {
  fs.mkdirSync(OUT + '/assets/js', { recursive: true });
  fs.copyFileSync(S + '/site/src/vlz.js', OUT + '/assets/js/vlz.js');
  for (const f of fs.readdirSync(S + '/site/src/icones')) fs.copyFileSync(S + '/site/src/icones/' + f, OUT + '/' + f);
  SAME = CONF.redes; const built = [], sitemap = [];
  for (const [k, cfg] of Object.entries(PAGES)) {
    const src = fs.readFileSync(`${P}/${k}.dc.html`, 'utf8');
    const depth = cfg.dir ? 1 : 0, up = depth ? '../' : '';
    const xdc = between(src, '<x-dc>', '</x-dc>');
    const helmet = between(xdc, '<helmet>', '</helmet>');
    let tpl = xdc.replace(/<helmet>[\s\S]*?<\/helmet>/, '').trim();
    const scriptTag = src.match(/<script type="text\/x-dc" data-dc-script(?: data-props='([^']*)')?>([\s\S]*?)<\/script>/);
    const rawProps = scriptTag[1] ? JSON.parse(scriptTag[1]) : {};
    const props = {};
    for (const [pk, pv] of Object.entries(rawProps)) if (pk[0] !== '$' && pv && 'default' in pv) props[pk] = pv.default;
    let code = scriptTag[2];
    const title = cfg.title || between(src, '<title>', '</title>').trim();
    tpl = rewrite(tpl, depth); code = rewrite(code, depth);
    // leveza: fotos médias (assets/img/m) fora da capa; carregamento preguiçoso; a original fica para a foto ampliada
    {
      let primeira = true;
      tpl = tpl.replace(/<img\b([^>]*?)src="([^"]*assets\/img\/)([^"\/]+\.webp)"/g, (m, antes, dir, nome) => {
        if (primeira) { primeira = false; return '<img fetchpriority="high"' + antes + 'src="' + dir + nome + '"'; }
        const med = fs.existsSync(OUT + '/assets/img/m/' + nome);
        return '<img loading="lazy" decoding="async"' + antes + 'src="' + dir + (med ? 'm/' : '') + nome + '"';
      });
      code = code.replace(/(assets\/img\/)([^'"\/]+\.webp)/g, (m, dir, nome) => fs.existsSync(OUT + '/assets/img/m/' + nome) ? dir + 'm/' + nome : m);
    }
    if (k === 'Contato') {
      // envio do formulário: Web3Forms (chave em conteudo/site.json); se falhar ou não houver chave, abre o app de e-mail
      const W3F = JSON.stringify(CONF.web3forms || '');
      const a = "self.setState({ ct_tentou: true, ct_status: valido ? 'email' : '' });";
      if (!code.includes(a)) throw new Error('contato: envio mudou');
      code = code.replace(a, `if (st.ct_status === 'enviando') return; if (!valido) { self.setState({ ct_tentou: true, ct_status: '' }); return; }
          var assunto = cv('ct_assunto') || 'Contato pelo blog'; var corpo = cv('ct_msg') + '\\n\\n— ' + cv('ct_nome') + '\\n' + cv('ct_email') + (cv('ct_tel') ? '\\n' + cv('ct_tel') : '');
          var porEmail = function () { self.setState({ ct_tentou: true, ct_status: 'email' }); window.location.href = 'mailto:vanlifezando@gmail.com?subject=' + encodeURIComponent(assunto + ' · Vanlifezando') + '&body=' + encodeURIComponent(corpo); };
          var chave = ${W3F}; if (!chave || !window.fetch) { porEmail(); return; }
          self.setState({ ct_tentou: true, ct_status: 'enviando' });
          fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ access_key: chave, subject: assunto + ' · Vanlifezando', from_name: 'Site Vanlifezando', name: cv('ct_nome'), email: cv('ct_email'), telefone: cv('ct_tel'), assunto: assunto, message: cv('ct_msg'), botcheck: '' }) })
            .then(function (r) { return r.json(); })
            .then(function (j) { if (j && j.success) self.setState({ ct_status: 'ok', ct_tentou: false, ct_nome: '', ct_email: '', ct_tel: '', ct_assunto: '', ct_msg: '' }); else porEmail(); })
            .catch(porEmail);`);
      const b = "mostrarAvisoEmail: st.ct_status === 'email',";
      if (!code.includes(b)) throw new Error('contato: aviso (código) mudou');
      code = code.replace(b, `mostrarAvisoEmail: !!st.ct_status,
        avisoTitulo: st.ct_status === 'ok' ? 'Mensagem enviada!' : st.ct_status === 'enviando' ? 'Enviando…' : 'Abrimos o seu app de e-mail com a mensagem pronta,',
        avisoTexto: st.ct_status === 'ok' ? ' Obrigada por escrever. A gente responde no seu e-mail assim que der.' : st.ct_status === 'enviando' ? '' : ' é só clicar em enviar. Se nada abriu, escreva direto para vanlifezando@gmail.com.',
        textoBotao: st.ct_status === 'enviando' ? 'ENVIANDO…' : 'ENVIAR MENSAGEM',`);
      const t = /Tudo certo com o formulário! <strong>Neste protótipo[\s\S]*?continuam preenchidos\./;
      if (!t.test(tpl)) throw new Error('contato: aviso mudou');
      tpl = tpl.replace(t, '<strong>{{avisoTitulo}}</strong>{{avisoTexto}}');
      if (!tpl.includes('ENVIAR POR E-MAIL</button>')) throw new Error('contato: botão mudou');
      tpl = tpl.replace('ENVIAR POR E-MAIL</button>', '{{textoBotao}}</button>');
      const pv = 'Nada de lista de e-mails nem compartilhamento com terceiros.';
      if (CONF.web3forms) { if (!tpl.includes(pv)) throw new Error('contato: frase de privacidade mudou');
        tpl = tpl.replace(pv, 'Nada de lista de e-mails: o envio passa pelo serviço Web3Forms só para chegar até nós.'); }
    }
    let head = rewrite(helmet, depth);
    const links = (head.match(/<link[^>]*>/g) || []).join('\n');
    const styles = (head.match(/<style>[\s\S]*?<\/style>/g) || []).join('\n');
    const ogTag = (tpl.match(/<img[^>]+src="[^"]+\.webp"[^>]*>/) || [])[0] || '';
    let ogRel = cfg.imagem || ((ogTag.match(/src="([^"]+\.webp)"/) || [])[1] || '').replace(/^(\.\.\/)+/, '').replace('/m/', '/');
    let ogAlt = cfg.imagemAlt || (ogTag.match(/alt="([^"]*)"/) || [])[1] || '';
    if (!ogRel && !cfg.noindex) { ogRel = CONF.imagem_padrao; ogAlt = ogAlt || 'Nica e Bruno, do Vanlifezando'; }
    const ogImg = ogRel ? SITE + '/' + ogRel : '';
    let ogW = 0, ogH = 0;
    if (ogRel) { try { const b = fs.readFileSync(OUT + '/' + ogRel); const v = b.toString('ascii', 12, 16);
      if (v === 'VP8X') { ogW = 1 + b.readUIntLE(24, 3); ogH = 1 + b.readUIntLE(27, 3); }
      else if (v === 'VP8 ') { ogW = b.readUInt16LE(26) & 0x3fff; ogH = b.readUInt16LE(28) & 0x3fff; }
      else if (v === 'VP8L') { const n = b.readUInt32LE(21); ogW = (n & 0x3fff) + 1; ogH = ((n >> 14) & 0x3fff) + 1; } } catch {} }
    const imgObj = ogImg ? { '@type': 'ImageObject', url: ogImg, ...(ogW ? { width: ogW, height: ogH } : {}), ...(ogAlt ? { caption: ogAlt } : {}) } : undefined;
    const url = SITE + '/' + (cfg.dir ? cfg.dir + '/' : '');
    const hash = require('crypto').createHash('md5').update(JSON.stringify([title, cfg.desc, tpl, code])).digest('hex');
    const dt = DATAS[cfg.dir] || (DATAS[cfg.dir] = {});
    if (cfg.publicado) dt.publicado = cfg.publicado; if (!dt.publicado) dt.publicado = HOJE;
    if (dt.hash !== hash) { dt.hash = hash; dt.modificado = HOJE; }
    if (!dt.modificado) dt.modificado = dt.publicado;
    const ORG = { '@type': 'Organization', '@id': SITE + '/#org', name: CONF.nome, url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/icon-512.png', width: 512, height: 512 }, sameAs: SAME, email: CONF.email };
    const PESSOAS = CONF.pessoas.map(x => ({ '@type': 'Person', '@id': SITE + '/sobre-nos/#' + x.nome.toLowerCase(), name: x.nome, url: SITE + '/sobre-nos/', worksFor: { '@id': SITE + '/#org' } }));
    const autorLd = () => { const nomes = (cfg.autor || 'Nica').split(/\s+e\s+/); return nomes.map(n => ({ '@type': 'Person', '@id': SITE + '/sobre-nos/#' + n.toLowerCase(), name: n, url: SITE + '/sobre-nos/' })); };
    const trilha = nome => ({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Início', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: nome, item: url }] });
    let grafo = [];
    if (cfg.noindex) grafo = [];
    else if (cfg.tipo === 'home') grafo = [{ '@type': 'WebSite', '@id': SITE + '/#site', name: CONF.nome, url, inLanguage: 'pt-BR', description: cfg.desc, publisher: { '@id': SITE + '/#org' } }, ORG];
    else if (cfg.type === 'article') { const a = autorLd(); grafo = [{ '@type': 'BlogPosting', headline: title, description: cfg.desc, image: imgObj,
      inLanguage: 'pt-BR', mainEntityOfPage: url, url, datePublished: dt.publicado, dateModified: dt.modificado, ...(cfg.categoria ? { articleSection: cfg.categoria } : {}),
      author: a.length === 1 ? a[0] : a, publisher: { '@id': SITE + '/#org' }, isPartOf: { '@id': SITE + '/#site' } }, ORG, trilha(title)]; }
    else if (cfg.tipo === 'sobre') grafo = [{ '@type': 'AboutPage', name: title, url, description: cfg.desc, inLanguage: 'pt-BR', ...(imgObj ? { primaryImageOfPage: imgObj } : {}), about: { '@id': SITE + '/#org' } }, { ...ORG, founder: PESSOAS.map(x => ({ '@id': x['@id'] })) }, ...PESSOAS, trilha('Sobre nós')];
    else if (cfg.tipo === 'contato') grafo = [{ '@type': 'ContactPage', name: title, url, description: cfg.desc, inLanguage: 'pt-BR', about: { '@id': SITE + '/#org' } }, ORG, trilha('Contato')];
    const ld = grafo.length ? { '@context': 'https://schema.org', '@graph': grafo } : null;
    sitemap.push({ url, noindex: !!cfg.noindex, mod: dt.modificado, pub: dt.publicado, title, desc: cfg.desc, article: cfg.type === 'article', img: ogImg });
    const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escAttr(title)}</title>
<meta name="description" content="${escAttr(cfg.desc)}">
${cfg.noindex ? '<meta name="robots" content="noindex, follow">\n' : ''}<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="Vanlifezando">
<meta property="og:locale" content="pt_BR">
<meta property="og:type" content="${cfg.type || 'website'}">
<meta property="og:title" content="${escAttr(cfg.ogTitle || title)}">
<meta property="og:description" content="${escAttr(cfg.ogDesc || cfg.desc)}">
<meta name="twitter:title" content="${escAttr(cfg.ogTitle || title)}">
<meta name="twitter:description" content="${escAttr(cfg.ogDesc || cfg.desc)}">
${cfg.type === 'article' ? `<meta property="article:published_time" content="${dt.publicado}">\n<meta property="article:modified_time" content="${dt.modificado}">\n` : ''}${ogImg ? `<meta property="og:image" content="${escAttr(ogImg)}">\n${ogW ? `<meta property="og:image:width" content="${ogW}">\n<meta property="og:image:height" content="${ogH}">\n` : ''}${ogAlt ? `<meta property="og:image:alt" content="${escAttr(ogAlt)}">\n<meta name="twitter:image:alt" content="${escAttr(ogAlt)}">\n` : ''}<meta name="twitter:image" content="${escAttr(ogImg)}">\n` : ''}${cfg.type === 'article' && cfg.categoria ? `<meta property="article:section" content="${escAttr(cfg.categoria)}">\n` : ''}${k === 'Main' && CONF.google_verificacao ? `<meta name="google-site-verification" content="${escAttr(CONF.google_verificacao)}">\n` : ''}${k === 'Main' && CONF.bing_verificacao ? `<meta name="msvalidate.01" content="${escAttr(CONF.bing_verificacao)}">\n` : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#141B12">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="Vanlifezando" href="/feed.xml">
${ld ? `<script type="application/ld+json">${jsonSafe(ld)}</script>\n` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${links}
${styles}
<style>#vlz{container-type:inline-size;width:100%}#vlz header{position:fixed!important;top:0;left:0;right:0;z-index:50!important;transition:background-color .3s,box-shadow .3s}#vlz header>div{transition:padding .3s}html.vlz-rolou #vlz header{background:rgba(15,20,13,0.97)!important;box-shadow:0 1px 0 rgba(221,161,94,0.25)}html.vlz-rolou #vlz header>div{padding-top:8px!important;padding-bottom:8px!important}#vlz div:has(> nav[aria-label="Menu principal"]){position:fixed!important;inset:0!important;height:auto!important;z-index:70!important}#vlz [id]{scroll-margin-top:84px!important}@media (max-width:600px){#vlz footer>div{flex-direction:column!important;flex-wrap:nowrap!important;align-items:stretch!important;gap:22px!important;padding-top:40px!important;padding-bottom:40px!important}#vlz footer>div>a[aria-label^="Vanlifezando"]{align-self:center;font-size:15px!important;letter-spacing:0.32em!important;margin-right:-0.32em}#vlz footer nav[aria-label="Rodapé"]{flex-direction:row!important;flex-wrap:nowrap!important;justify-content:space-between!important;gap:16px!important;border-top:1px solid rgba(242,240,232,0.14);padding-top:22px}#vlz footer nav[aria-label="Rodapé"]>div{gap:4px!important}#vlz footer nav[aria-label="Rodapé"]>div:first-child{align-items:flex-start}#vlz footer nav[aria-label="Rodapé"]>div:last-child{align-items:flex-end;text-align:right}#vlz footer nav[aria-label="Rodapé"] a{font-size:10px!important;letter-spacing:0.08em!important}}@media (max-width:370px){#vlz footer nav[aria-label="Rodapé"] a{font-size:9px!important;letter-spacing:0.05em!important}#vlz footer nav[aria-label="Rodapé"]{gap:10px!important}}</style>
</head>
<body>
<div id="vlz" data-pre="1"><!--VLZ-PRE--></div>
<script type="application/json" id="vlz-dados">${jsonSafe({ tpl, code, props })}</script>
<script src="${up}assets/js/vlz.js?v=${VER}" defer></script>
${CONSENT}</body>
</html>
`;
    const dir = cfg.dir ? OUT + '/' + cfg.dir : OUT;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(dir + '/index.html', html);
    built.push(dir + '/index.html');
  }
  fs.writeFileSync(DATAS_F, JSON.stringify(DATAS, null, 2) + '\n');
  { const R = JSON.parse(fs.readFileSync(S + '/site/conteudo/redirecionamentos.json', 'utf8')).lista || [];
    let ht = fs.readFileSync(S + '/site/conteudo/htaccess.base', 'utf8');
    if (R.length) ht = ht.replace('RewriteEngine On\n', 'RewriteEngine On\n# redirecionamentos 301 (conteudo/redirecionamentos.json)\n' + R.map(r => `RewriteRule ^${r.de.replace(/^\//, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$ https://vanlifezando.com${r.para} [L,R=301]`).join('\n') + '\n');
    fs.writeFileSync(OUT + '/.htaccess', ht); }
  const idx = sitemap.filter(x => !x.noindex);
  // sitemap: cada página com a data da última mudança real (não a data do build)
  fs.writeFileSync(OUT + '/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
    idx.map(x => `  <url><loc>${x.url}</loc><lastmod>${x.mod}</lastmod>${x.img ? `<image:image><image:loc>${escAttr(x.img)}</image:loc></image:image>` : ''}</url>`).join('\n') + '\n</urlset>\n');
  // feed RSS dos artigos, do mais novo para o mais antigo (o Google também aceita como sitemap)
  const rfc = d => new Date(d + 'T09:00:00Z').toUTCString();
  const arts = idx.filter(x => x.article).sort((a, b) => b.pub.localeCompare(a.pub));
  const xe = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  fs.writeFileSync(OUT + '/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n<title>Vanlifezando</title>\n<link>${SITE}/</link>\n<description>${xe(PAGES.Main.desc)}</description>\n<language>pt-BR</language>\n<atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>\n` +
    (arts.length ? `<lastBuildDate>${rfc(arts.map(a => a.mod).sort().pop())}</lastBuildDate>\n` : '') +
    arts.map(a => `<item><title>${xe(a.title)}</title><link>${a.url}</link><guid isPermaLink="true">${a.url}</guid><pubDate>${rfc(a.pub)}</pubDate><description>${xe(a.desc)}</description></item>`).join('\n') + '\n</channel>\n</rss>\n');
  // página 404 da marca (não indexada)
  fs.writeFileSync(OUT + '/404.html', `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Página não encontrada · Vanlifezando</title><meta name="robots" content="noindex"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#141B12;color:#F6ECDF;font-family:system-ui,-apple-system,sans-serif;text-align:center;padding:24px}h1{font-family:Georgia,serif;font-size:34px;margin:0 0 12px}p{color:#cfc6b4;margin:0 0 24px;line-height:1.5}a{display:inline-block;margin:6px;padding:12px 20px;border-radius:999px;background:#DDA15E;color:#141B12;font-weight:700;text-decoration:none}a.o{background:transparent;color:#DDA15E;border:1px solid #DDA15E}</style></head><body><div><h1>Essa estrada não existe</h1><p>A página que você procurou mudou de lugar ou nunca existiu.</p><a href="/">Ir para o início</a><a class="o" href="/dolomitas-de-motorhome/">Guia das Dolomitas</a><a class="o" href="/vida-na-estrada/">Vida na estrada</a></div></body></html>\n`);
  // pré-renderiza o conteúdo (Google e quem abre sem JavaScript veem tudo)
  const b = await chromium.launch();
  for (const f of built) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.route(/^https?:/, r => r.abort());
    await p.goto('file://' + f);
    await p.waitForFunction(() => window.__vlzPrimeiro);
    const pre = await p.evaluate(() => window.__vlzPrimeiro);
    if (errs.length) console.log('ERR', f, errs);
    const txt = fs.readFileSync(f, 'utf8').replace('<!--VLZ-PRE-->', () => pre);
    fs.writeFileSync(f, txt);
    console.log(path.relative(OUT, f), Math.round(txt.length / 1024) + 'KB');
    await p.close();
  }
  await b.close();
})();

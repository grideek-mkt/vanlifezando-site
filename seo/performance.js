// Mede LCP, CLS e peso de cada página no celular (servidor local http://127.0.0.1:8765, ver build/serve.sh).
// Uso: node seo/performance.js   → aviso se LCP > 2,5 s ou CLS > 0,1 (limites "bom" do Google). Rede local: o LCP real no 4G é maior.
const { chromium, devices } = require('playwright');
const PAGS = ['/', '/dolomitas-de-motorhome/', '/vida-na-estrada/', '/sobre-nos/', '/contato/'];
(async () => {
  const b = await chromium.launch(); const res = []; let ruim = 0;
  for (const u of PAGS) {
    const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8 * 10, uploadThroughput: 750e3 / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.addInitScript(() => { window.__lcp = 0; window.__cls = 0;
      new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
    let bytes = 0; p.on('response', async r => { try { const h = await r.headerValue('content-length'); bytes += +h || (await r.body()).length; } catch {} });
    await p.goto('http://127.0.0.1:8765' + u, { waitUntil: 'load', timeout: 120000 });
    await p.waitForTimeout(2500);
    await p.mouse.wheel(0, 600); await p.waitForTimeout(800);
    const m = await p.evaluate(() => ({ lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3),
      fontes: [...document.querySelectorAll('link[href*="fonts.googleapis"]')].map(l => /display=swap/.test(l.href)), imgsSemTam: [...document.querySelectorAll('main img, #vlz img')].filter(i => !i.getAttribute('width') && !i.style.aspectRatio).length }));
    if (m.lcp > 2500 || m.cls > 0.1) ruim++;
    res.push(`${u.padEnd(28)} LCP ${(m.lcp / 1000).toFixed(2)} s  CLS ${m.cls}  baixado ${(bytes / 1024).toFixed(0)} KB  fontes swap ${m.fontes.every(Boolean) ? 'sim' : 'não'}`);
    await ctx.close();
  }
  await b.close(); console.log('PERFORMANCE (celular, 4G simulado, CPU 4x mais lenta)\n' + res.join('\n'));
  if (ruim) console.log(`\n${ruim} página(s) fora do limite "bom" do Google (LCP ≤ 2,5 s, CLS ≤ 0,1)`);
})();

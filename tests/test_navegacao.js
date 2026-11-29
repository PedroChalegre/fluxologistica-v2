// Teste opcional em navegador: veja os requisitos no README.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const site = process.env.SITE_URL || 'http://localhost:4173';

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
    headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    for (const [width, height] of [[320, 568], [375, 812], [667, 375], [768, 1024], [1366, 768]]) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      await page.addInitScript(() => { window.open = url => { window.testWhatsAppUrl = url; return null; }; });
      await page.goto(site, { waitUntil: 'load' });
      assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType), 'none');
      // Uma posição intermediária continua acessível e não é atraída para outro painel.
      const scroll = await page.evaluate(async () => {
        const y = document.querySelector('#servicos').offsetTop + 213;
        window.scrollTo(0, y);
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return { target: y, actual: scrollY };
      });
      assert(Math.abs(scroll.target - scroll.actual) < 2, JSON.stringify(scroll));
      const link = page.locator('.empresa__link');
      assert.equal(await link.getAttribute('href'), '#servicos');
      assert((await link.evaluate(el => el.getBoundingClientRect().height)) >= 44);
      await link.click();
      assert.equal(new URL(page.url()).hash, '#servicos');

      const button = page.locator('#btn-enviar');
      await button.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.waitForFunction(() => document.body.classList.contains('is-contact-in-view'));
      assert.equal(await page.locator('.wa-float').isVisible(), false);
      const visible = await button.evaluate(el => {
        const r = el.getBoundingClientRect();
        return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight &&
          [[r.left + 10, r.top + 10], [r.right - 10, r.top + 10], [r.left + 10, r.bottom - 10], [r.right - 10, r.bottom - 10]]
            .every(([x, y]) => el.contains(document.elementFromPoint(x, y)));
      });
      assert(visible, 'botão do formulário cortado ou coberto');
      await button.click();
      assert((await page.locator('.field.is-invalid').count()) > 0);
      for (const [id, value] of Object.entries({ 'f-nome': 'Ana Silva', 'f-telefone': '81987654321', 'f-email': 'ana@example.com' })) {
        await page.locator('#' + id).fill(value);
      }
      await page.locator('#f-uf-origem').selectOption('PE');
      await page.locator('#f-origem').fill('Recife');
      await page.locator('#f-uf-destino').selectOption('PE');
      await page.locator('#f-destino').fill('Olinda');
      await page.locator('#f-tipoCarga').selectOption({ label: 'Carga geral' });
      await button.click();
      const url = await page.evaluate(() => window.testWhatsAppUrl);
      assert(url && url.startsWith('https://wa.me/5581983483187?text='));
      assert(decodeURIComponent(url).includes('Ana Silva'));
      assert.equal(await page.locator('#form-status a').getAttribute('href'), url, 'alternativa se o popup for bloqueado');
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForFunction(() => !document.body.classList.contains('is-contact-in-view'));
      assert(await page.locator('.wa-float').isVisible());
      await page.close();
      console.log(`OK navegação e formulário ${width}x${height}`);
    }
    const noJs = await browser.newPage({ viewport: { width: 375, height: 812 }, javaScriptEnabled: false });
    await noJs.goto(site);
    assert.equal(await noJs.locator('#form-orcamento').isVisible(), false);
    assert(await noJs.locator('.contato__noscript a').isVisible());
    assert((await noJs.locator('.contato__noscript a').getAttribute('href')).startsWith('https://wa.me/5581983483187?text='));
    await noJs.close();
    console.log('OK alternativa sem JavaScript');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

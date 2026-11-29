// Testes opcionais em navegador: consulte o README para os requisitos.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  try {
    for (const [width, height] of [[320, 568], [375, 667], [390, 844], [667, 375], [768, 1024], [960, 600]]) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(() => { window.open = url => { window.testWhatsAppUrl = url; return {}; }; });
      await page.goto(process.env.SITE_URL || 'http://localhost:4173', { waitUntil: 'load' });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, 'rolagem horizontal');
      assert.equal(await page.locator('.servicos__index a').count(), 6);
      assert.equal(await page.locator('#f-nome').evaluate(el => getComputedStyle(el).fontSize), '16px');
      assert.equal(await page.locator('.hero__inner').evaluate(el => getComputedStyle(el).textAlign), width <= 640 ? 'center' : 'start', 'alinhamento do hero');
      assert.equal(await page.locator('[data-wa-preview], [data-preview-toggle], [data-preview-text]').count(), 0, 'prévia da mensagem removida');
      const mailLinks = await page.locator('a[href^="mailto:"]').evaluateAll(links => links.map(link => link.href));
      assert.equal(mailLinks.length, 3, 'três links de e-mail');
      assert(mailLinks.every(href => href.startsWith('mailto:fluxolog.rec@gmail.com?subject=')), 'destinatário do e-mail');
      assert(mailLinks.every(href => decodeURIComponent(href).includes('Solicitação de orçamento') && decodeURIComponent(href).includes('Destino:')), 'mensagem automática do e-mail');

      await page.locator('[data-burger]').click();
      assert.equal(await page.locator('[data-burger]').getAttribute('aria-expanded'), 'true');
      // Em telas baixas, cada item deve ser acessível rolando a área do menu.
      for (const link of await page.locator('#mobile-menu a').all()) {
        await link.scrollIntoViewIfNeeded();
        const box = await link.boundingBox();
        assert(box && box.y >= 0 && box.y + box.height <= height + 2, 'link do menu inacessível: ' + JSON.stringify({ width, height, box, text: await link.innerText() }));
      }
      await page.locator('#mobile-menu a[href="#contato"]').first().click();
      assert.equal(await page.locator('[data-burger]').getAttribute('aria-expanded'), 'false');

      await page.locator('#btn-enviar').click();
      assert((await page.locator('.field.is-invalid').count()) > 0, 'validação do formulário');
      for (const [id, value] of Object.entries({ 'f-nome': 'Ana Silva', 'f-telefone': '81987654321', 'f-email': 'email-invalido' })) {
        await page.locator('#' + id).fill(value);
      }
      assert(await page.locator('#f-origem').isDisabled(), 'cidade bloqueada antes de escolher a UF');
      await page.locator('#f-uf-origem').selectOption('PE');
      assert(!(await page.locator('#f-origem').isDisabled()), 'cidade liberada após escolher a UF');
      const pernambucoCities = await page.locator('#f-cidades-origem option').evaluateAll(options => options.map(option => option.value));
      assert(pernambucoCities.includes('Recife') && !pernambucoCities.includes('São Paulo'), 'cidades filtradas pela UF de origem');
      await page.locator('#f-origem').fill('Recife');
      await page.locator('#f-uf-origem').selectOption('SP');
      assert.equal(await page.locator('#f-origem').inputValue(), '', 'cidade anterior limpa ao trocar a UF');
      const saoPauloCities = await page.locator('#f-cidades-origem option').evaluateAll(options => options.map(option => option.value));
      assert(saoPauloCities.includes('São Paulo') && !saoPauloCities.includes('Recife'), 'cidades atualizadas para a nova UF');
      await page.locator('#f-uf-origem').selectOption('PE');
      await page.locator('#f-origem').fill('Recife');
      await page.locator('#f-uf-destino').selectOption('PE');
      await page.locator('#f-destino').fill('Olinda');
      await page.locator('#f-tipoCarga').selectOption({ label: 'Carga geral' });
      assert.equal(await page.locator('[data-form-readiness]').innerText(), '5 / 6 obrigatórios');
      assert(!(await page.locator('[data-form-readiness]').evaluate(el => el.classList.contains('is-ready'))), 'campos inválidos não completam o indicador');
      await page.locator('#f-email').fill('ana@example.com');
      assert.equal(await page.locator('[data-form-readiness]').innerText(), '6 / 6 obrigatórios');
      assert(await page.locator('[data-form-readiness]').evaluate(el => el.classList.contains('is-ready')), 'campos válidos completam o indicador');
      await page.locator('#btn-enviar').click();
      const url = await page.evaluate(() => window.testWhatsAppUrl);
      assert(url && url.startsWith('https://wa.me/5581983483187?text='));
      const message = decodeURIComponent(url).split('?text=')[1];
      assert(message.includes('Ana Silva'));
      assert(message.includes('Carga geral'));
      assert(message.includes('Recife / PE'));
      assert(message.includes('Olinda / PE'));
      assert.deepEqual(errors, []);
      console.log(`OK ${width}x${height}`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

// Teste opcional em navegador: veja os requisitos no README.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  try {
    for (const [width, height] of [[320, 568], [375, 812], [768, 1024], [1100, 700], [1366, 768], [1920, 1080]]) {
      for (const javaScriptEnabled of [true, false]) {
        const page = await browser.newPage({ viewport: { width, height }, javaScriptEnabled, reducedMotion: 'reduce' });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(process.env.SITE_URL || 'http://localhost:4173', { waitUntil: 'load' });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, 'rolagem horizontal');
        for (const id of ['servicos', 'diferenciais', 'frota', 'compromisso', 'contato']) {
          assert(await page.locator(`#${id} h2`).isVisible(), `título invisível: ${id}`);
        }
        for (const selector of ['.serv-card p', '.diferenciais .dif p', '.compromisso .step p']) {
          assert(await page.locator(selector).first().evaluate(el => parseFloat(getComputedStyle(el).fontSize)) >= 16,
            `texto comprimido: ${selector}`);
        }
        assert.equal(await page.locator('.servicos__index a').count(), 6);
        assert.equal(await page.locator('.servicos__list article').count(), 6);
        const boxes = await Promise.all(['02', '03', '04'].map(id => page.locator('#servico-' + id).boundingBox()));
        if (width >= 1100) {
          assert(Math.abs(boxes[0].y - boxes[2].y) < 1, 'três cartões por linha no desktop');
        } else if (width >= 768) {
          assert(Math.abs(boxes[0].y - boxes[1].y) < 1 && boxes[2].y > boxes[0].y, 'dois cartões por linha no tablet');
        } else {
          assert(boxes[1].y > boxes[0].y && boxes[2].y > boxes[1].y, 'cartões empilhados no celular');
        }
        for (const link of await page.locator('.serv-card__link').all()) {
          assert(await link.isVisible());
          assert((await link.boundingBox()).height >= 44, 'alvo de toque do WhatsApp');
        }
        assert.equal(await page.locator('.diferenciais .dif').count(), 4);
        assert.equal(await page.locator('.compromisso .step').count(), 4);
        await page.locator('.servicos__index a[href="#servico-06"]').click();
        assert.equal(new URL(page.url()).hash, '#servico-06');
        assert.deepEqual(errors, []);
        await page.close();
      }
      console.log(`OK seções ${width}x${height}, com e sem JavaScript`);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

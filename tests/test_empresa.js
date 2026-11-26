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
    for (const [width, height] of [[1100, 700], [1280, 720], [1366, 768], [1560, 742], [1920, 1080]]) {
      for (const javaScriptEnabled of [true, false]) {
        const page = await browser.newPage({ viewport: { width, height }, javaScriptEnabled, reducedMotion: 'reduce' });
        await page.goto((process.env.SITE_URL || 'http://localhost:4173') + '/#empresa', { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        const bounds = await page.evaluate(() => {
          const rect = selector => {
            const r = document.querySelector(selector).getBoundingClientRect();
            return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height };
          };
          return {
            header: rect('.header'), head: rect('.empresa__head'),
            image: rect('.empresa__media'), stage: rect('.empresa__stage'),
            text: rect('.empresa__head > div:nth-child(2)'),
            fontSize: parseFloat(getComputedStyle(document.querySelector('.empresa__head .lead')).fontSize),
            scrollWidth: document.documentElement.scrollWidth,
          };
        });
        assert.equal(bounds.scrollWidth, width, 'rolagem horizontal');
        assert(bounds.head.top >= bounds.header.bottom - 1, 'título coberto pelo cabeçalho');
        assert(bounds.head.bottom <= height && bounds.image.bottom <= height,
          `introdução e imagem não cabem na tela ${width}x${height}: ${JSON.stringify(bounds)}`);
        assert(bounds.fontSize >= 16, 'texto introdutório comprimido');
        assert(bounds.image.height >= 460, 'imagem comprimida');
        assert(bounds.image.left >= bounds.text.right, 'imagem não está ao lado do texto');
        assert(bounds.stage.top >= bounds.head.bottom, 'ficha deve vir depois da introdução');
        assert.equal(await page.locator('.empresa__facts .empresa__fact').count(), 4);
        assert.equal(await page.locator('.empresa__pillar').count(), 3);
        await page.locator('.empresa__link').click();
        assert(new URL(page.url()).hash === '#servicos', 'link para serviços');
        await page.close();
      }
      console.log(`OK Quem somos ${width}x${height}, com e sem JavaScript`);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

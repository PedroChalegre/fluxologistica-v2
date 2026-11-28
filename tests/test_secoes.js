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
        const boxes = await Promise.all(['01', '02', '03', '04', '05', '06'].map(id => page.locator('#servico-' + id).boundingBox()));
        if (width >= 1100) {
          assert(boxes.every(box => box), 'cartões de serviço visíveis');
          assert(Math.abs(boxes[0].y - boxes[2].y) < 1 && Math.abs(boxes[3].y - boxes[5].y) < 1, 'grade 3×2 no desktop');
          assert(boxes[0].x < boxes[1].x && boxes[1].x < boxes[2].x && boxes[3].y > boxes[0].y, 'ordem da grade de serviços');
        } else if (width >= 768) {
          assert(Math.abs(boxes[0].y - boxes[1].y) < 1 && boxes[2].y > boxes[0].y, 'dois cartões por linha no tablet');
        } else {
          assert(boxes[1].y > boxes[0].y && boxes[2].y > boxes[1].y, 'cartões empilhados no celular');
        }
        const contactColumns = await page.locator('.contato__grid').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
        assert.equal(contactColumns, width >= 1041 ? 2 : 1, 'colunas do contato conforme o breakpoint');
        assert.equal(await page.locator('[data-hero-panel], [data-corridor], [data-video-toggle]').count(), 0, 'controles removidos ausentes');
        const mailLinks = await page.locator('a[href^="mailto:"]').evaluateAll(links => links.map(link => link.href));
        assert.equal(mailLinks.length, 3, 'três links de e-mail');
        assert(mailLinks.every(href => href.startsWith('mailto:fluxolog.rec@gmail.com?subject=')), 'destinatário do e-mail');
        assert(mailLinks.every(href => decodeURIComponent(href).includes('Solicitação de orçamento') && decodeURIComponent(href).includes('Nome:')), 'mensagem automática do e-mail');
        assert((await page.locator('.cinfo__value--mail').textContent()).includes('fluxolog.rec@gmail.com'), 'e-mail visível atualizado');
        if (javaScriptEnabled) {
          const button = page.locator('.btn').first();
          await button.hover();
          assert.equal(await button.evaluate(el => getComputedStyle(el).transform), 'none', 'hover sem transformação com movimento reduzido');

          const whatsappButton = page.locator('.wa-float');
          await whatsappButton.hover();
          await page.waitForFunction(() => {
            const label = document.querySelector('.wa-float__label');
            return parseFloat(getComputedStyle(label).opacity) > 0.99;
          }, null, { timeout: 2000 });
          const whatsappBox = await whatsappButton.boundingBox();
          const whatsappLabelBox = await page.locator('.wa-float__label').boundingBox();
          assert(whatsappBox.width > 100, 'botão do WhatsApp expande no hover');
          assert(whatsappLabelBox.x >= whatsappBox.x &&
            whatsappLabelBox.x + whatsappLabelBox.width <= whatsappBox.x + whatsappBox.width + 1,
            'texto do WhatsApp visível dentro do botão');
        }
        const specialistButton = page.locator('.hero__actions .btn--ghost');
        await specialistButton.hover();
        await page.waitForFunction(() => {
          const button = document.querySelector('.hero__actions .btn--ghost');
          return getComputedStyle(button).color === 'rgb(32, 39, 34)' &&
            getComputedStyle(button, '::before').backgroundColor === 'rgb(255, 255, 255)';
        }, null, { timeout: 2000 });
        for (const link of await page.locator('.serv-card__link').all()) {
          assert(await link.isVisible());
          assert((await link.boundingBox()).height >= 44, 'alvo de toque do WhatsApp');
        }
        assert.equal(await page.locator('.diferenciais .dif').count(), 4);
        const differenceNumber = page.locator('.dif__number').first();
        assert.equal(await differenceNumber.evaluate(el => getComputedStyle(el).position), 'absolute', 'numeração dos diferenciais posicionada no cartão');
        const differenceNumberBox = await differenceNumber.boundingBox();
        const differenceCardBox = await page.locator('.diferenciais .dif').first().boundingBox();
        assert(differenceNumberBox.x >= differenceCardBox.x && differenceNumberBox.x + differenceNumberBox.width <= differenceCardBox.x + differenceCardBox.width, 'numeração dos diferenciais dentro do cartão');
        assert.equal(await page.locator('.compromisso .step').count(), 4);
        await page.locator('.servicos__index a[href="#servico-06"]').click();
        assert.equal(new URL(page.url()).hash, '#servico-06');
        assert.deepEqual(errors, []);
        await page.close();
      }
      console.log(`OK seções ${width}x${height}, com e sem JavaScript`);
    }

    const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'no-preference' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.env.SITE_URL || 'http://localhost:4173', { waitUntil: 'load' });

    await page.locator('[data-filter="transporte"]').click();
    const filterState = await page.evaluate(() => {
      const articles = Array.from(document.querySelectorAll('.servicos__list article'));
      const links = Array.from(document.querySelectorAll('.servicos__index a'));
      return {
        visible: articles.filter(article => !article.classList.contains('serv-is-hidden')).length,
        hiddenLinks: links.filter(link => link.classList.contains('is-filtered')).length,
        synchronized: links.every(link => {
          const article = document.querySelector(link.getAttribute('href'));
          const matches = article && (article.getAttribute('data-cat') || '').split(/\s+/).includes('transporte');
          return link.classList.contains('is-filtered') === !matches;
        })
      };
    });
    assert.deepEqual(filterState, { visible: 2, hiddenLinks: 4, synchronized: true });

    const firstFleetButton = page.locator('.frota__zoom').first();
    await firstFleetButton.click();
    await page.waitForFunction(() => !document.getElementById('frota-lightbox').hidden);
    assert(await page.locator('main').evaluate(el => el.inert), 'fundo inerte com a lightbox aberta');
    await page.waitForFunction(() => document.getElementById('frota-lightbox').contains(document.activeElement));
    await page.keyboard.press('Shift+Tab');
    assert(await page.evaluate(() => document.getElementById('frota-lightbox').contains(document.activeElement)), 'foco preso na lightbox');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.getElementById('frota-lightbox').hidden);
    await page.waitForFunction(() => document.activeElement && document.activeElement.matches('.frota__zoom'));

    await page.locator('.frota__mosaic').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('.frota__cell--main').classList.contains('is-in'));
    await page.waitForFunction(() => !getComputedStyle(document.querySelector('.frota__cell--main')).clipPath.includes('100%'));
    assert(await page.locator('.frota__cell').evaluateAll(cells => cells.every(cell => cell.classList.contains('is-in'))), 'todas as imagens da Frota reveladas');

    assert.deepEqual(errors, []);
    await page.close();
    console.log('OK interações, acessibilidade, e-mail e Frota');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

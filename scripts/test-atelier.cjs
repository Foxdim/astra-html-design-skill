'use strict';

const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { driver, settle, measure, axePath } = require('./capture.cjs');
const { inspect } = require('./check-dialog.cjs');

async function test() {
  const browser = await driver().chromium.launch();
  const axe = axePath();
  try {
    for (const [width, height, font, colorScheme] of [
      [320,720,200,'light'], [390,844,100,'dark'], [667,320,100,'light'],
      [832,900,100,'light'], [833,900,100,'dark'], [1024,720,200,'dark'], [1280,720,100,'light'],
    ]) {
      const page = await browser.newPage({ viewport: { width, height }, colorScheme, reducedMotion: 'reduce' });
      const errors = [];
      page.setDefaultTimeout(5000);
      page.on('pageerror', error => errors.push(error.message));
      page.on('requestfailed', request => errors.push(request.url()));
      await page.route(/^https?:/, route => route.abort());
      async function open(file) {
        await page.goto(pathToFileURL(resolve(__dirname, '../examples/atelier', file)).href);
        if (font === 200) await page.addStyleTag({ content: ':root { font-size: 200% !important; }' });
        await settle(page);
        const metrics = await page.evaluate(measure);
        assert.equal(metrics.overflowPx, 0);
        assert.deepEqual(metrics.covered, []);
        assert.deepEqual(metrics.splitWords, []);
        assert.equal(metrics.brokenImages, 0);
        const switchView = await page.locator('header a:not(.brand)').boundingBox();
        assert.ok(switchView.height >= 44, 'Keep view navigation easy to tap');
        assert.equal(await page.locator('html').getAttribute('data-theme'), colorScheme);
      }
      await open('index.html');
      if (width === 390) {
        const obstruction = await page.addStyleTag({ content: '#offer {position:fixed;inset:0;z-index:10;background:white}' });
        assert.ok((await page.evaluate(measure)).covered.some(item => item.tag === 'h1#title'));
        await obstruction.evaluate(el => el.remove());
      }
      const img = page.locator('img');
      assert.ok(await img.evaluate(el => el.naturalWidth > 0));
      const source = await img.evaluate(el => el.currentSrc.split('/').pop());
      assert.equal(source, width <= 832 ? 'detail.webp' : 'glass.webp');
      const crop = await img.boundingBox();
      assert.ok(crop.width / crop.height > .59, 'Check narrow crop: keep the tongs visible');
      if (width === 832) {
        for (const next of [833, 1280, 832]) {
          await page.setViewportSize({ width: next, height });
          await settle(page);
          const box = await img.boundingBox();
          const title = await page.locator('h1').boundingBox();
          assert.ok(box.x + box.width <= title.x || box.y + box.height <= title.y, 'Image covers title after resize');
          assert.equal((await page.evaluate(measure)).overflowPx, 0);
        }
      }
      assert.ok(await page.locator('[value="11:00"]').isDisabled());
      await page.locator('[value="14:00"]').check();
      await page.selectOption('[name="people"]', '4');
      assert.match(await page.innerText('#review'), /\$340/);
      const preview = await inspect(page, '#review', 'dialog', axe);
      assert.deepEqual(preview.warnings, []);
      assert.match(await page.textContent('#summary'), /14:00.*4.*\$340/);
      await page.locator('[value="16:00"]').check();
      assert.equal(await page.inputValue('[name="people"]'), '1');
      assert.match(await page.innerText('#review'), /\$85/);

      await open('desk.html');
      const opener = '#classes li:nth-child(3) button';
      const edit = await inspect(page, opener, 'dialog', axe);
      assert.deepEqual(edit.warnings, []);
      assert.equal(await page.textContent('#edit-title'), 'Edit 14:00 class');
      const input = page.getByLabel('Places booked');
      const save = page.getByRole('button', { name: 'Save count' });
      await page.click(opener);
      for (const value of ['', '-1', '1.5', '7']) {
        await input.fill(value);
        await save.click();
        assert.ok(await page.locator('dialog').isVisible());
        assert.ok(await input.evaluate(el => !el.validity.valid));
      }
      await page.click('#cancel');
      await page.click(opener);
      assert.equal(await input.inputValue(), '2');
      await input.fill('4');
      await save.click();
      assert.ok(await page.locator(opener).evaluate(el => el === document.activeElement));
      assert.ok(await page.isVisible('#result'));
      assert.match(await page.innerText('#result'), /14:00: 4 of 6/);
      await page.check('#open-only');
      assert.equal(await page.locator('li:visible').count(), 3);
      await page.click(opener);
      assert.equal(await input.inputValue(), '4');
      await input.fill('6');
      await save.click();
      assert.ok(await page.locator(opener).isHidden());
      assert.equal(await page.evaluate(() => document.activeElement.id), 'open-only');
      assert.equal(await page.innerText('#count'), 'Showing 2 of 4 classes');
      assert.deepEqual(errors, []);
      console.log(`Atelier: ${width}px ${font}% ${colorScheme}, both views passed`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

test().catch(error => { console.error(error); process.exitCode = 1; });

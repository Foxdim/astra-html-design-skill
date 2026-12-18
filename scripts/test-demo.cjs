'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const { mkdir } = require('node:fs/promises');
const { driver, demo, measure, settle } = require('./capture.cjs');

async function test(output) {
  if (output) await mkdir(output, { mode: 0o700 });
  const browser = await driver().chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 760 }, locale: 'en-US' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(demo);
    await settle(page);
    const photo = async name => {
      if (output) await page.screenshot({ path: path.join(output, `${name}.png`) });
    };
    const injected = await page.addStyleTag({ content: 'li:not([hidden]) { grid-template-columns: 5rem 16rem 8rem; } li span { grid-column: 3; }' });
    const before = await page.evaluate(measure);
    assert.ok(before.overflowPx > 0, 'Expected the injected columns to cause overflow');
    await photo('before');
    await injected.evaluate(style => style.remove());
    await settle(page);
    const after = await page.evaluate(measure);
    assert.equal(after.overflowPx, 0);
    await photo('after');
    console.log(`Chromium ${browser.version()} | 320x760 | ${before.overflowPx}px -> ${after.overflowPx}px`);

    const hall = page.getByRole('combobox', { name: 'Screen' });
    const available = page.getByRole('checkbox', { name: 'Only shows with seats' });
    const visible = page.locator('#shows li:visible');
    for (const width of [320, 390, 607, 608, 609, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 760 });
      const metrics = await page.evaluate(measure);
      assert.equal(metrics.overflowPx, 0, `Page overflow at ${width}px`);
      assert.deepEqual(metrics.duplicateIds, []);
      assert.deepEqual(metrics.clipped, [], `Possible clipping at ${width}px`);
      assert.ok(!metrics.splitWords.some(item => item.tag === 'h1'), `Split heading at ${width}px`);
      const lines = await page.locator('h1').evaluate(el =>
        Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
      assert.equal(lines, 2, `Expected two lines in the demo title at ${width}px`);
      assert.equal(await visible.count(), 3);
      await hall.focus();
      await hall.selectOption('2');
      assert.equal(await visible.count(), 1);
      assert.equal(await page.getByRole('status').innerText(), '1 show');
      await page.keyboard.press('Tab');
      assert.ok(await available.evaluate(el => el === document.activeElement));
      await page.keyboard.press('Space');
      assert.equal(await visible.count(), 0);
      assert.equal(await page.getByRole('status').innerText(), 'No shows match these filters.');
      assert.equal((await page.evaluate(measure)).overflowPx, 0);
      await page.keyboard.press('Tab');
      assert.ok(await page.getByRole('button', { name: 'Clear filters' }).evaluate(el => el === document.activeElement));
      if (width === 320) {
        await photo('empty');
        // Force a bad title wrap without creating horizontal page overflow.
        const narrowTitle = await page.addStyleTag({ content: 'h1 { flex: 0 0 4em; }' });
        const broken = await page.evaluate(measure);
        assert.equal(broken.overflowPx, 0);
        assert.ok(broken.splitWords.some(item => item.tag === 'h1' && item.lines > 1));
        await photo('bad-wrap');
        await narrowTitle.evaluate(style => style.remove());
      }
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.activeElement === document.querySelector('select'), null, { timeout: 3000 });
      assert.equal(await hall.inputValue(), 'all');
      assert.equal(await available.isChecked(), false);
      assert.equal(await visible.count(), 3);
    }
    assert.deepEqual(errors, []);
    const plain = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } });
    await plain.goto(demo);
    assert.equal(await plain.locator('#shows li:visible').count(), 3);
    assert.equal(await plain.locator('form').isVisible(), false);
    console.log('Passed at 8 widths: titles, list, filters, empty state, keyboard, reset and focus. The basic list also passed with JS off.');
  } finally {
    await browser.close();
  }
}

test(process.argv[2]).catch(error => { console.error(error); process.exitCode = 1; });

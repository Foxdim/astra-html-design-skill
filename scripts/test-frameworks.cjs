'use strict';

const assert = require('node:assert/strict');
const { mkdir } = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { driver, measure, settle } = require('./capture.cjs');

async function run(output) {
  if (output) await mkdir(output, { mode: 0o700 });
  const browser = await driver().chromium.launch();
  const widths = [320, 390, 767, 768, 769, 1280];
  const baseline = new Map();
  try {
    for (const variant of ['plain', 'tailwind-3', 'tailwind-4', 'bootstrap']) {
      const url = pathToFileURL(path.resolve(__dirname, '../examples/frameworks', variant, 'index.html'));
      const page = await browser.newPage({ locale: 'en-US', reducedMotion: 'reduce' });
      const errors = [];
      page.setDefaultTimeout(5000);
      page.on('pageerror', error => errors.push(error.message));
      page.on('requestfailed', request => errors.push(request.url()));
      await page.route(/^https?:/, route => {
        errors.push(`Unexpected external request: ${route.request().url()}`);
        return route.abort();
      });
      const first = page.getByRole('radio', { name: '10:00' });
      const second = page.getByRole('radio', { name: '13:00' });
      const button = page.getByRole('button', { name: 'Review selection' });
      const focused = locator => locator.evaluate(el => document.activeElement === el);
      for (const width of widths) {
        const context = `${variant}, ${width}px`;
        await page.setViewportSize({ width, height: width < 768 ? 844 : 800 });
        await page.goto(url.href);
        await settle(page);
        const metrics = await page.evaluate(measure);
        assert.equal(metrics.overflowPx, 0, `Page overflow: ${context}`);
        assert.equal(metrics.brokenImages + metrics.missingAlt + metrics.failedFonts, 0, context);
        assert.deepEqual(metrics.duplicateIds, [], context);
        const image = await page.locator('img').boundingBox();
        const heading = await page.locator('h1').boundingBox();
        const action = await button.boundingBox();
        assert.ok(action.height >= 44, `Small action: ${context}`);
        if (width < 768) assert.ok(heading.y >= image.y + image.height, `Expected stacked layout: ${context}`);
        else assert.ok(heading.x >= image.x + image.width, `Expected two columns: ${context}`);
        const boxes = { image, heading, action };
        if (variant === 'plain') baseline.set(width, boxes);
        for (const [name, box] of Object.entries(boxes)) {
          for (const property of ['x', 'y', 'width', 'height']) {
            const expected = baseline.get(width)[name][property];
            assert.ok(Math.abs(box[property] - expected) <= 2,
              `${context}: ${name}.${property} = ${box[property]}, plain CSS = ${expected}`);
          }
        }
        if (output && [390, 1280].includes(width)) {
          await page.screenshot({ path: path.join(output, `${variant}-${width}.png`), fullPage: true });
        }
        assert.ok(await first.isChecked(), context);
        assert.ok(await page.getByRole('radio', { name: /16:00/ }).isDisabled(), context);
        await page.keyboard.press('Tab');
        assert.ok(await focused(page.getByRole('radio', { name: 'System' })), `Theme focus: ${context}`);
        await page.keyboard.press('Tab');
        assert.ok(await focused(first), `Initial focus: ${context}`);
        await page.keyboard.press('ArrowDown');
        assert.ok(await second.isChecked(), context);
        await page.keyboard.press('Tab');
        assert.ok(await focused(button), `Review focus: ${context}`);
        await page.keyboard.press('Enter');
        const summary = page.getByRole('heading', { name: 'Your choice: 13:00' });
        assert.ok(await focused(summary), `Summary focus: ${context}`);
        assert.equal((await page.evaluate(measure)).overflowPx, 0, context);
        await page.getByRole('button', { name: 'Change time' }).click();
        assert.ok(await focused(second) && await second.isChecked(), `Return focus: ${context}`);
        await first.check();
        await button.click();
        assert.ok(await page.getByRole('heading', { name: 'Your choice: 10:00' }).isVisible(), context);
      }
      assert.deepEqual(errors, []);
      await page.close();
      console.log(`${variant}: ${widths.length} widths passed. Layout, controls, disabled option, keyboard, review, and return checked.`);
    }
    console.log(`Chromium ${browser.version()}: image, heading, and action boxes match the plain CSS example within 2 CSS pixels.`);
  } finally {
    await browser.close();
  }
}

run(process.argv[2]).catch(error => { console.error(error); process.exitCode = 1; });

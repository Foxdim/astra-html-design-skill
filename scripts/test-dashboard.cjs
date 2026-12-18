'use strict';

const assert = require('node:assert/strict');
const { mkdir } = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { driver, measure, settle, textLines } = require('./capture.cjs');

async function run(output) {
  if (output) await mkdir(output, { mode: 0o700 });
  const browser = await driver().chromium.launch();
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce', locale: 'en-US' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const button = name => page.getByRole('button', { name });
    const search = page.getByRole('searchbox', { name: 'Search jobs' });
    const rows = page.locator('.job');
    const title = page.locator('#title');
    const focused = locator => locator.evaluate(el => document.activeElement === el);
    const photo = async name => {
      if (!output) return;
      await settle(page);
      await page.screenshot({ path: path.join(output, `${name}.png`), animations: 'disabled' });
    };
    const checkFit = async () => {
      const result = await page.evaluate(measure);
      assert.equal(result.overflowPx, 0, `Page too wide at ${result.viewport[0]}px`);
      assert.deepEqual(result.duplicateIds, []);
      assert.equal(result.missingAlt, 0);
      assert.equal(result.brokenImages, 0);
    };
    await page.goto(pathToFileURL(path.resolve(__dirname, '../examples/dashboard/index.html')).href);
    await page.setViewportSize({ width: 1280, height: 800 });
    const wide = await page.addStyleTag({ content: `
      h1 { background:linear-gradient(100deg,#4838c4,#854da8); color:white; padding:2.5rem; font-size:3.5rem; border-radius:2rem; }
      .job { margin-block:1rem; border:2px solid #8178f5; box-shadow:0 8px 18px #6653cf30; border-radius:1rem; }
      .queue { background:transparent; border:0; }` });
    await photo('wide-before');
    await wide.evaluate(style => style.remove());
    await checkFit();
    await photo('wide-after');
    await page.setViewportSize({ width: 390, height: 844 });
    const narrow = await page.addStyleTag({ content: '.workspace { grid-template-columns: 36rem 21rem; }' });
    const before = await page.evaluate(measure);
    assert.ok(before.overflowPx > 0);
    await photo('narrow-before');
    await narrow.evaluate(style => style.remove());
    await checkFit();
    await photo('narrow-after');
    console.log(`Chromium ${browser.version()}, 390px: ${before.overflowPx}px extra width before, 0px after.`);

    await page.setViewportSize({ width: 1280, height: 720 });
    const action = await button('Mark ready').boundingBox();
    assert.ok(action && action.y + action.height <= 720, 'The main action should fit on a short laptop.');
    await photo('short-screen');

    const widths = [320, 390, 511, 512, 513, 591, 592, 593, 768, 959, 960, 961, 1280, 1440];
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 720 });
      await page.reload();
      await settle(page);
      await checkFit();
      assert.equal(await rows.count(), 6);
      assert.equal(await button('Needs review 4').getAttribute('aria-pressed'), 'false');
      await rows.nth(1).press('Enter');
      assert.equal(await title.textContent(), 'Harbor Sessions');
      if (width < 960) {
        assert.ok(await focused(title));
        if (width === 390) await photo('narrow-detail');
        await button('Back to jobs').press('Enter');
      }
      assert.ok(await focused(rows.nth(1)));
      await search.fill('night');
      await button('Needs review 1').click();
      assert.equal(await rows.count(), 1);
      await button('Mark ready').click();
      assert.equal(await rows.count(), 0);
      assert.ok(await page.getByText('No matching jobs').isVisible());
      assert.ok(await focused(button('Undo')));
      assert.ok(await button('Ready 1').isVisible());
      await checkFit();
      await page.keyboard.press('Enter');
      assert.equal(await rows.count(), 1);
      assert.ok(await focused(rows.first()));
      assert.equal(await title.textContent(), 'Night Market');
      await search.fill('no-match');
      await button('Clear filters').click();
      assert.ok(await focused(search));
      assert.equal(await rows.count(), 6);
      await button('Ready 2').click();
      assert.equal(await rows.count(), 2);
      await button('Return to review').click();
      assert.equal(await rows.count(), 1);
      await checkFit();
    }
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.reload();
    await page.addStyleTag({ content: ':root { font-size: 200%; }' });
    for (const width of [1024, 320]) {
      await page.setViewportSize({ width, height: 720 });
      await checkFit();
      const lines = await rows.first().locator('strong').evaluate(textLines);
      assert.ok(lines >= 1 && lines <= 2, `Night Market: ${lines} lines at ${width}px`);
      assert.equal(await rows.first().locator('time').evaluate(textLines), 1);
      assert.ok(await button(/Night Market.*Due.*10:15/).isVisible());
    }
    await rows.first().click();
    await checkFit();
    assert.ok(await focused(title));
    assert.deepEqual(errors, []);
    console.log(`Passed ${widths.length} widths: selection, keyboard return, counts, filters, empty state, undo, clear, reload and fit.`);
  } finally {
    await browser.close();
  }
}

run(process.argv[2]).catch(error => { console.error(error); process.exitCode = 1; });

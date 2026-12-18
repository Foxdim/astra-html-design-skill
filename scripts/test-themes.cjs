'use strict';

const assert = require('node:assert/strict');
const { mkdir, readFile } = require('node:fs/promises');
const path = require('node:path');
const { driver, settle, measure, textLines } = require('./capture.cjs');

const root = path.resolve(__dirname, '../examples/frameworks');
const origin = 'https://workshop.test';
const key = 'astra.workshop.appearance';
const variants = ['plain', 'tailwind-3', 'tailwind-4', 'bootstrap'];
const palette = {
  dark: ['rgb(16, 24, 39)', 'rgb(28, 42, 62)', 'rgb(237, 243, 252)', 'rgb(166, 204, 255)'],
  light: ['rgb(244, 242, 237)', 'rgb(255, 255, 255)', 'rgb(20, 40, 66)', 'rgb(23, 62, 116)'],
};

// Give the examples a shared test origin without exposing a local server.
async function setup(browser, variant, javaScriptEnabled = true) {
  const context = await browser.newContext({ javaScriptEnabled, colorScheme: 'dark',
    viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const errors = [];
  context.on('page', page => {
    page.setDefaultTimeout(4000);
    page.on('pageerror', error => errors.push(error.message));
  });
  const files = ['appearance.js', 'appearance.css', 'session.js', 'print.svg',
    ...['index.html', 'style.css', 'output.css', 'theme.css', 'bootstrap.min.css'].map(name => `${variant}/${name}`)];
  await context.route('**/*', async route => {
    const url = new URL(route.request().url());
    const file = url.pathname.slice(1);
    if (url.origin !== origin || !files.includes(file)) return route.abort();
    const source = path.join(root, file);
    if (file !== 'appearance.js') return route.fulfill({ path: source });
    // Record the state at the end of the actual head script, not after page load.
    const probe = '\nwindow.earlyTheme = [document.documentElement.dataset.theme, document.body === null];';
    return route.fulfill({ contentType: 'application/javascript', body: await readFile(source, 'utf8') + probe });
  });
  return { context, errors };
}

async function check(page, mode, theme, early = false) {
  if (mode) {
    await page.waitForFunction(([choice, color]) =>
      document.querySelector('.theme-picker :checked')?.value === choice &&
      document.documentElement.dataset.theme === color, [mode, theme]);
    assert.equal(await page.locator('.theme-picker :checked').count(), 1);
    if (early) assert.deepEqual(await page.evaluate(() => window.earlyTheme), [theme, true]);
    if (page.url().includes('/bootstrap/')) assert.equal(await page.locator('html').getAttribute('data-bs-theme'), theme);
  } else {
    assert.equal(await page.locator('.theme-picker').isVisible(), false);
  }
  const colors = await page.evaluate(() => {
    const style = selector => getComputedStyle(document.querySelector(selector));
    return [style('body').backgroundColor, style('main').backgroundColor, style('h1').color,
      style('form button').backgroundColor];
  });
  assert.deepEqual(colors, palette[theme], `${page.url()}: ${mode} / ${theme}`);
  assert.equal((await page.evaluate(measure)).overflowPx, 0);
}

async function run(output) {
  if (output) await mkdir(output, { mode: 0o700 });
  const browser = await driver().chromium.launch();
  try {
    for (const variant of variants) {
      const url = `${origin}/${variant}/index.html`;
      const { context, errors } = await setup(browser, variant);
      const page = await context.newPage();
      const choice = name => page.getByRole('radio', { name, exact: true });
      const stored = () => page.evaluate(k => localStorage.getItem(k), key);
      await page.goto(url);
      await check(page, 'system', 'dark', true);
      assert.equal(await stored(), null);
      for (const width of [390, 1280, 320]) {
        await page.setViewportSize({ width, height: width === 1280 ? 800 : 844 });
        await settle(page);
        await check(page, 'system', 'dark');
        for (const name of ['System', 'Light', 'Dark']) assert.ok((await choice(name).boundingBox()).height >= 44);
        if (output) await page.screenshot({ path: path.join(output, `${variant}-dark-${width}.png`), fullPage: true });
      }
      await page.emulateMedia({ colorScheme: 'light' });
      await check(page, 'system', 'light');
      await page.reload();
      await check(page, 'system', 'light', true);
      await page.emulateMedia({ colorScheme: 'dark' });
      await check(page, 'system', 'dark');
      await page.keyboard.press('Tab');
      await page.keyboard.press('ArrowRight');
      await check(page, 'light', 'light');
      assert.equal(await page.locator('.theme-picker :focus-visible + span').evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
      assert.equal(await stored(), 'light');
      await page.reload();
      await check(page, 'light', 'light', true);
      await page.emulateMedia({ colorScheme: 'light' });
      await choice('13:00').check();
      await choice('Dark').click();
      await check(page, 'dark', 'dark');
      assert.ok(await choice('13:00').isChecked());
      assert.equal(await stored(), 'dark');
      await page.reload();
      await check(page, 'dark', 'dark', true);
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.emulateMedia({ colorScheme: 'light' });
      await settle(page);
      await check(page, 'dark', 'dark');
      const other = await context.newPage();
      await other.goto(url);
      await other.getByRole('radio', { name: 'System' }).click();
      await check(page, 'system', 'light');
      await check(other, 'system', 'dark');
      assert.equal(await stored(), null);
      await page.reload();
      await check(page, 'system', 'light', true);
      await choice('Light').click();
      await check(other, 'light', 'light');
      await other.close();
      await page.evaluate(k => localStorage.setItem(k, 'invalid'), key);
      await page.reload();
      await check(page, 'system', 'light', true);
      await page.addInitScript(() => {
        Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Blocked', 'SecurityError'); } });
      });
      await page.reload();
      await check(page, 'system', 'light', true);
      await choice('Dark').click();
      await check(page, 'dark', 'dark');
      assert.match(await page.getByRole('status').innerText(), /could not save/);
      await page.addStyleTag({ content: ':root { font-size: 200%; }' });
      for (const width of [320, 768]) {
        await page.setViewportSize({ width, height: 720 });
        await check(page, 'dark', 'dark');
        assert.equal(await page.locator('h1').evaluate(textLines), 2, `${variant} ${width}: split heading`);
        for (const input of await page.locator('form input[name="time"]').all()) {
          const time = await input.evaluateHandle(el => el.nextSibling);
          assert.equal(await time.evaluate(textLines), 1, `${variant} ${width}: split time`);
        }
        assert.equal(await page.locator('form label span').evaluate(textLines), 1, `${variant} ${width}: split Full label`);
      }
      assert.deepEqual(errors, []);
      await context.close();

      const noJS = await setup(browser, variant, false);
      const plain = await noJS.context.newPage();
      await plain.goto(url);
      await check(plain, null, 'dark');
      await plain.emulateMedia({ colorScheme: 'light' });
      await check(plain, null, 'light');
      await noJS.context.close();
      console.log(`${variant}: head, device, keyboard, manual choice, reload, tabs, storage, large type and no-JS colors passed.`);
    }
  } finally {
    await browser.close();
  }
}

run(process.argv[2]).catch(error => { console.error(error); process.exitCode = 1; });

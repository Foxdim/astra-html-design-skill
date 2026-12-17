'use strict';

const { mkdir, writeFile } = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

function driver() {
  for (const name of ['playwright', 'playwright-core']) {
    try {
      return require(require.resolve(name, { paths: [__dirname, process.cwd()] }));
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND') throw error;
    }
  }
  throw new Error('Playwright not found. See the setup steps in USAGE.md.');
}

const demo = pathToFileURL(path.resolve(__dirname, '../examples/index.html')).href;

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

function measure() {
  const root = document.documentElement;
  const outside = [];
  const clipped = [];
  const ids = new Set();
  const duplicates = new Set();
  for (const el of document.querySelectorAll('body, body *')) {
    if (el.id && ids.has(el.id)) duplicates.add(el.id);
    if (el.id) ids.add(el.id);
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    const tag = el.localName + (el.id ? '#' + el.id : '');
    if ((rect.left < -1 || rect.right > root.clientWidth + 1) && outside.length < 30) {
      outside.push({ tag, left: Math.round(rect.left), right: Math.round(rect.right) });
    }
    const style = getComputedStyle(el);
    const x = el.scrollWidth > el.clientWidth + 1 && ['clip', 'hidden'].includes(style.overflowX);
    const y = el.scrollHeight > el.clientHeight + 1 && ['clip', 'hidden'].includes(style.overflowY);
    if ((x || y) && clipped.length < 30) clipped.push({ tag, x, y });
  }
  return {
    viewport: [root.clientWidth, innerHeight],
    document: [root.scrollWidth, root.scrollHeight],
    overflowPx: Math.max(0, root.scrollWidth - root.clientWidth),
    outside, clipped, duplicateIds: [...duplicates],
    brokenImages: [...document.images].filter(img => img.complete && !img.naturalWidth).length,
    pendingImages: [...document.images].filter(img => !img.complete).length,
    missingAlt: document.querySelectorAll('img:not([alt])').length,
    failedFonts: [...document.fonts].filter(font => font.status === 'error').length,
  };
}

async function scan(target, output, ready) {
  const local = target === 'demo';
  const url = new URL(local ? demo : target);
  if (!local && (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname))) {
    throw new Error('Use demo or an authorized local HTTP(S) test URL.');
  }
  const browser = await driver().chromium.launch();
  try {
    await mkdir(output, { mode: 0o700 });
    const report = { browser: browser.version(), dpr: 1, runs: [] };
    for (const [width, height] of [[320, 720], [390, 844], [768, 1024], [1280, 720], [1440, 900]]) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1,
        locale: 'en-US', colorScheme: 'light', reducedMotion: 'reduce' });
      const errors = { js: 0, console: 0, http: 0, failedRequests: 0 };
      page.on('pageerror', () => errors.js++);
      page.on('console', message => { if (message.type() === 'error') errors.console++; });
      page.on('response', response => { if (response.status() >= 400) errors.http++; });
      page.on('requestfailed', () => errors.failedRequests++);
      const response = await page.goto(url.href, { waitUntil: 'load', timeout: 30000 });
      if (response && !response.ok()) throw new Error(`Document returned HTTP ${response.status()}`);
      if (new URL(page.url()).origin !== url.origin) throw new Error('Unexpected redirect.');
      if (ready) await page.locator(ready).waitFor({ state: 'visible', timeout: 10000 });
      await settle(page);
      const metrics = await page.evaluate(measure);
      const name = `${width}x${height}`;
      for (const fullPage of [false, true]) {
        await page.screenshot({ path: path.join(output, `${name}-${fullPage ? 'full' : 'view'}.png`),
          fullPage, animations: 'disabled', caret: 'hide', timeout: 20000 });
      }
      report.runs.push({ name, ...metrics, errors });
      console.log(`${name}: overflow ${metrics.overflowPx}px, outside ${metrics.outside.length}, possible clips ${metrics.clipped.length}`);
      await page.close();
    }
    await writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  } finally {
    await browser.close();
  }
}

module.exports = { driver, demo, measure, settle };
if (require.main === module) {
  const [target, output, ready] = process.argv.slice(2);
  if (!target || !output) {
    console.error('node scripts/capture.cjs demo|http://localhost:3000 new-output-folder [ready-selector]');
    process.exitCode = 1;
  } else {
    scan(target, output, ready).catch(error => {
      console.error(error.message);
      process.exitCode = 1;
    });
  }
}

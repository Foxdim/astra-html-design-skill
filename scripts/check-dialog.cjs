'use strict';

const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { mkdir, writeFile } = require('node:fs/promises');
const { driver, settle, measure, axePath, accessibility } = require('./capture.cjs');

// Only a caller-selected, non-mutating opener in a trusted local demo.
async function inspect(page, opener, dialog, axe, screenshot) {
  const warnings = [];
  const button = page.locator(opener);
  const panel = page.locator(dialog);
  const url = page.url();
  if (await panel.isVisible()) throw new Error('The panel must start closed.');
  await button.focus();
  await button.click();
  await panel.waitFor({ state: 'visible' });
  if (page.url() !== url) throw new Error('The opener navigated. Use a local dialog trigger.');
  await settle(page);
  // Visibility can become true while an opening transition is still off screen.
  await panel.evaluate(async el => {
    const opening = el.getAnimations().filter(animation => animation.playState === 'running' &&
      animation.effect.getComputedTiming().endTime <= 1500 && animation.playbackRate >= 1);
    await Promise.allSettled(opening.map(animation => animation.finished));
  });
  const metrics = await panel.evaluate(el => {
    const rect = el.getBoundingClientRect();
    const nested = [...el.querySelectorAll('*')].filter(child => {
      if (!child.clientWidth || child.matches('input,textarea,select')) return false;
      return child.scrollWidth > child.clientWidth + 1 && getComputedStyle(child).overflowX !== 'visible';
    });
    return {
      width: el.clientWidth, extraWidth: Math.max(0, el.scrollWidth - el.clientWidth),
      offScreen: rect.left < -1 || rect.right > innerWidth + 1 || rect.top < -1 || rect.bottom > innerHeight + 1,
      innerOverflow: nested.slice(0, 10).map(child => child.localName + (child.id ? '#' + child.id : '')),
      clippedHeight: el.scrollHeight > el.clientHeight + 1 && ['hidden','clip'].includes(getComputedStyle(el).overflowY),
      focusInside: el.contains(document.activeElement),
    };
  });
  if (metrics.extraWidth) warnings.push(`Panel overflows by ${metrics.extraWidth}px.`);
  if (metrics.innerOverflow.length) warnings.push(`Check inner width: ${metrics.innerOverflow.join(', ')}.`);
  if (metrics.offScreen || metrics.clippedHeight) warnings.push('Panel extends past the screen or clips vertically.');
  if (!metrics.focusInside) warnings.push('Opening did not move focus into the modal.');
  if (screenshot) await page.screenshot({ path: screenshot, animations: 'disabled', caret: 'hide' });
  if (axe) {
    metrics.accessibility = await accessibility(page, axe);
    for (const rule of metrics.accessibility.failures) warnings.push(`${rule.id}: ${rule.count}, first: ${rule.targets[0]}`);
  }
  // Chromium can visit browser chrome between the first and last controls.
  for (const key of ['Shift+Tab', 'Tab', 'Tab', 'Shift+Tab']) {
    await page.keyboard.press(key);
    const focus = await panel.evaluate(el => {
      if (el.contains(document.activeElement)) return 'inside';
      return document.activeElement === document.body ? 'body' : 'outside';
    });
    if (focus === 'outside' && !metrics.escaped) {
      metrics.escaped = true;
      warnings.push(`${key} reached a background control.`);
    }
    if (focus === 'body') metrics.bodyFocus = true;
  }
  if (!await panel.evaluate(el => el.contains(document.activeElement))) {
    await page.keyboard.press('Tab');
    if (!await panel.evaluate(el => el.contains(document.activeElement))) warnings.push('Check focus after the Tab sequence.');
  }
  await page.keyboard.press('Escape');
  try {
    await panel.waitFor({ state: 'hidden', timeout: 1500 });
    await settle(page);
    metrics.returned = await button.count() === 1 && await button.evaluate(el => el === document.activeElement);
    if (!metrics.returned) warnings.push('Focus did not return to the selected opener.');
  } catch (error) {
    if (error.name !== 'TimeoutError') throw error;
    warnings.push('Escape did not close this modal.');
  }
  return { ...metrics, warnings };
}

async function run(file, output, opener, dialog) {
  if (!file || !path.isAbsolute(file) || !/\.html?$/i.test(file) || !output || !opener || !dialog) {
    throw new Error('node scripts/check-dialog.cjs /absolute/demo.html new-folder "#open" "#dialog"');
  }
  const browser = await driver().chromium.launch();
  try {
    await mkdir(output, { mode: 0o700 });
    const axe = axePath();
    const report = { browser: browser.version(), axeAvailable: Boolean(axe), runs: [] };
    for (const [width, height, colorScheme, font] of [
      [390,844,'light',100], [1280,720,'dark',100], [390,844,'dark',100],
      [667,320,'light',100], [320,720,'light',200], [1024,720,'dark',200],
    ]) {
      const name = `${width}x${height}-${colorScheme}-${font}`;
      const page = await browser.newPage({ viewport: { width, height }, colorScheme,
        locale: process.env.ASTRA_LOCALE || 'en-US', reducedMotion: 'reduce', serviceWorkers: 'block' });
      page.setDefaultTimeout(5000);
      await page.context().route(/^https?:/, route => route.abort());
      let errors = 0;
      page.on('pageerror', () => errors++);
      await page.goto(pathToFileURL(file).href);
      if (font === 200) await page.addStyleTag({ content: ':root { font-size: 200% !important; }' });
      await settle(page);
      const { overflowPx } = await page.evaluate(measure);
      const metrics = await inspect(page, opener, dialog, axe, path.join(output, `${name}.png`));
      if (errors) metrics.warnings.push(`${errors} page errors.`);
      report.runs.push({ name, pageOverflowBefore: overflowPx, ...metrics });
      console.log(name, metrics.warnings.join(' ') || 'No automatic warnings.');
      await page.close();
    }
    await writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
    if (report.runs.some(run => run.warnings.length)) process.exitCode = 2;
  } finally {
    await browser.close();
  }
}

module.exports = { inspect };
if (require.main === module) run(...process.argv.slice(2)).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});

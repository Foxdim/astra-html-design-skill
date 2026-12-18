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

// Use on a single text node or an element with plain text only.
function textLines(node) {
  const range = document.createRange();
  range.selectNodeContents(node);
  return new Set(Array.from(range.getClientRects(), rect => rect.top)).size;
}

function measure() {
  const root = document.documentElement;
  const outside = [];
  const clipped = [];
  const splitWords = [];
  const cellSpills = [];
  const scrollAreas = [];
  const covered = [];
  const modalOpen = [...document.querySelectorAll('dialog[open],[role="dialog"][aria-modal="true"]')]
    .some(el => el.getClientRects().length && getComputedStyle(el).visibility === 'visible');
  let hiddenOutside = 0;
  const ids = new Set();
  const duplicates = new Set();
  const missingAnchors = new Set();
  const offscreenFocusable = [];
  const unnamedControls = [];
  const unpinnedSidebars = [];
  const nonAsciiCode = [];
  const range = document.createRange();
  for (const el of document.querySelectorAll('body, body *')) {
    if (el.id && ids.has(el.id)) duplicates.add(el.id);
    if (el.id) ids.add(el.id);
    if (nonAsciiCode.length < 20) {
      if (el.id && /[^\x00-\x7F]/.test(el.id)) nonAsciiCode.push(`#${el.id}`);
      for (const cls of el.classList) {
        if (/[^\x00-\x7F]/.test(cls)) { nonAsciiCode.push(`.${cls}`); break; }
      }
      for (const attr of el.attributes) {
        if (attr.name.startsWith('data-') && /[^\x00-\x7F]/.test(attr.name)) { nonAsciiCode.push(attr.name); break; }
      }
    }
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    const tag = el.localName + (el.id ? '#' + el.id : '');
    const style = getComputedStyle(el);
    if (style.visibility !== 'visible') {
      if (rect.left < -1 || rect.right > root.clientWidth + 1) hiddenOutside++;
      continue;
    }
    if (offscreenFocusable.length < 20 && !el.disabled && el.getAttribute('tabindex') !== '-1' &&
        (rect.width > 2 || rect.height > 2) &&
        el.matches('a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex]') &&
        !el.closest('[inert],[hidden],[aria-hidden="true"]') &&
        (rect.right <= 0 || rect.left >= root.clientWidth)) {
      let container = el.parentElement;
      while (container && container !== document.body) {
        if (container.scrollWidth > container.clientWidth + 1 && ['auto', 'scroll'].includes(getComputedStyle(container).overflowX)) break;
        container = container.parentElement;
      }
      if (!container || container === document.body) offscreenFocusable.push({ tag, left: Math.round(rect.left) });
    }
    if (unnamedControls.length < 20 && (rect.width > 2 || rect.height > 2) &&
        el.matches('a[href], button, [role="button"], [role="link"], [role="tab"]') &&
        !el.closest('[inert],[hidden],[aria-hidden="true"]')) {
      const labelledBy = (el.getAttribute('aria-labelledby') || '').trim().split(/\s+/).filter(Boolean)
        .map(id => document.getElementById(id)?.textContent || '').join(' ').trim();
      const mediaName = [...el.querySelectorAll('img[alt], svg[aria-label], svg title')]
        .map(node => node.getAttribute('alt') || node.getAttribute('aria-label') || node.textContent || '').join(' ').trim();
      const accName = (el.getAttribute('aria-label') || '').trim() || labelledBy ||
        el.innerText.trim() || (el.getAttribute('title') || '').trim() || mediaName;
      if (!accName) unnamedControls.push(tag);
    }
    if (unpinnedSidebars.length < 10 && root.clientWidth >= 1024 && el.matches('aside, [role="complementary"]') &&
        rect.width < root.clientWidth * 0.5 && rect.height > innerHeight + 40 &&
        root.scrollHeight > innerHeight * 1.4 && ['static', 'relative'].includes(style.position) &&
        el.querySelector('nav') && !el.closest('dialog')) {
      unpinnedSidebars.push({ tag, height: Math.round(rect.height) });
    }
    if (!modalOpen && covered.length < 20 && rect.width >= 4 && rect.height >= 4 &&
        el.matches('h1,h2,button,input,select,textarea,a[href],output,strong,dt,dd,time,[role="alert"],[role="status"],[data-review]') &&
        !el.closest('dialog,[aria-hidden="true"]')) {
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      if (x >= 0 && x < innerWidth && y >= 0 && y < innerHeight) {
        let layer = document.elementFromPoint(x, y);
        if (layer && !el.contains(layer) && !layer.contains(el)) {
          while (layer && !['sticky','fixed'].includes(getComputedStyle(layer).position)) layer = layer.parentElement;
          if (layer && !layer.contains(el)) covered.push({ tag, top: Math.round(rect.top + scrollY), layer: layer.localName });
        }
      }
    }
    if (el.scrollWidth > el.clientWidth + 1 && ['auto', 'scroll'].includes(style.overflowX) && scrollAreas.length < 30) {
      scrollAreas.push({ tag, extra: el.scrollWidth - el.clientWidth, top: Math.round(rect.top + scrollY) });
    }
    if ((rect.left < -1 || rect.right > root.clientWidth + 1) && outside.length < 30) {
      let container = el.parentElement;
      while (container && container !== document.body) {
        if (container.scrollWidth > container.clientWidth + 1 && ['auto','scroll'].includes(getComputedStyle(container).overflowX)) break;
        container = container.parentElement;
      }
      outside.push({ tag, left: Math.round(rect.left), right: Math.round(rect.right), localScroll: !!container && container !== document.body });
    }
    if (cellSpills.length < 30 && el.matches('th,td') && el.scrollWidth > el.clientWidth + 2 && style.overflowX === 'visible') {
      cellSpills.push({ tag, row: el.parentElement.rowIndex, column: el.cellIndex, extra: el.scrollWidth - el.clientWidth });
    }
    const x = el.scrollWidth > el.clientWidth + 1 && ['clip', 'hidden'].includes(style.overflowX);
    const y = el.scrollHeight > el.clientHeight + 1 && ['clip', 'hidden'].includes(style.overflowY);
    if ((x || y) && clipped.length < 30) clipped.push({ tag, x, y });
    // Check short labels only. Do not copy their text to the report.
    if (splitWords.length >= 30 || rect.width < 3 ||
        !el.matches('h1,h2,h3,button,a,label,span,strong,small,time,th,td,dt,dd,legend')) continue;
    for (const node of el.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE || node.length > 120) continue;
      for (const match of node.data.matchAll(/[\p{Script=Latin}\d]+(?::\d+)?/gu)) {
        const length = match[0].length;
        if (length < 3 || length > 16) continue;
        range.setStart(node, match.index);
        range.setEnd(node, match.index + length);
        const boxes = Array.from(range.getClientRects());
        const lines = new Set(boxes.map(box => box.top)).size;
        if (lines > 1) {
          splitWords.push({ tag, length, lines, top: Math.round(boxes[0].top + scrollY) });
          break;
        }
      }
      if (splitWords.length >= 30) break;
    }
  }
  for (const link of document.querySelectorAll('a[href^="#"]')) {
    const raw = link.getAttribute('href');
    if (raw === '#') {
      missingAnchors.add('#');
      continue;
    }
    const targetId = decodeURIComponent(raw.slice(1));
    if (targetId && !document.getElementById(targetId) && !document.getElementsByName(targetId).length) {
      missingAnchors.add('#' + targetId);
    }
  }
  const walker = document.createTreeWalker(document, NodeFilter.SHOW_COMMENT);
  let commentNode;
  while (nonAsciiCode.length < 20 && (commentNode = walker.nextNode())) {
    if (/[^\x00-\x7F]/.test(commentNode.nodeValue || '')) nonAsciiCode.push('html-comment');
  }
  for (const script of document.querySelectorAll('script:not([src])')) {
    if (nonAsciiCode.length >= 20) break;
    const text = script.textContent || '';
    if (/(?:^|\n)\s*\/\/[^\n]*[^\x00-\x7F]/.test(text) || /\/\*[\s\S]*?[^\x00-\x7F][\s\S]*?\*\//.test(text)) {
      nonAsciiCode.push('script-comment');
    }
  }
  const tabCount = document.querySelectorAll('[role="tab"]').length;
  const brokenTabs = tabCount > 0 && document.querySelectorAll('[role="tabpanel"]').length === 0 ? tabCount : 0;
  return {
    viewport: [root.clientWidth, innerHeight],
    document: [root.scrollWidth, root.scrollHeight],
    overflowPx: Math.max(0, root.scrollWidth - root.clientWidth),
    outside, hiddenOutside, scrollAreas, clipped, splitWords, cellSpills, covered,
    duplicateIds: [...duplicates],
    missingAnchors: [...missingAnchors].slice(0, 30),
    offscreenFocusable, unnamedControls, brokenTabs, unpinnedSidebars,
    nonAsciiCode: [...new Set(nonAsciiCode)],
    brokenImages: [...document.images].filter(img => img.complete && !img.naturalWidth).length,
    pendingImages: [...document.images].filter(img => !img.complete).length,
    missingAlt: document.querySelectorAll('img:not([alt])').length,
    failedFonts: [...document.fonts].filter(font => font.status === 'error').length,
  };
}

function axePath() {
  try { return require.resolve('axe-core/axe.min.js', { paths: [__dirname, process.cwd()] }); }
  catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error;
    console.warn('Accessibility scan skipped: axe-core not found. Check labels, focus and contrast manually.');
    return null;
  }
}

async function accessibility(page, axe) {
  await page.addScriptTag({ path: axe });
  return page.evaluate(async () => {
    const { violations, incomplete } = await window.axe.run(document, {
      preload: false,
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
    return {
      failures: violations.map(rule => ({ id: rule.id, count: rule.nodes.length,
        targets: rule.nodes.slice(0, 10).map(node => node.target) })),
      manual: incomplete.map(rule => ({ id: rule.id, count: rule.nodes.length })),
    };
  });
}

async function scan(target, output, ready, review, action) {
  const local = target === 'demo';
  const file = review && path.isAbsolute(target) && /\.html?$/i.test(target);
  const url = new URL(local ? demo : file ? pathToFileURL(target) : target);
  if (!local && !file && (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname))) {
    throw new Error('Use demo or an authorized local HTTP(S) test URL.');
  }
  const browser = await driver().chromium.launch();
  try {
    await mkdir(output, { mode: 0o700 });
    const locale = process.env.ASTRA_LOCALE || 'en-US';
    const report = { browser: browser.version(), dpr: 1, locale, runs: [] };
    const sizes = [[320, 720], [390, 844], [768, 1024], [1280, 720], [1440, 900]];
    let axe;
    if (review) {
      axe = axePath();
      report.axeAvailable = Boolean(axe);
      sizes.push([390, 844, 'dark'], [1280, 720, 'dark'], [320, 720, 'light', 200], [1024, 720, 'light', 200]);
    }
    const warnings = new Set();
    const notes = new Set();
    for (const [width, height, colorScheme = 'light', font = 100] of sizes) {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1,
        locale, colorScheme, reducedMotion: 'reduce' });
      if (file) await page.route(/^https?:/, route => route.abort());
      const errors = { js: 0, console: 0, http: 0, failedRequests: 0 };
      page.on('pageerror', () => errors.js++);
      page.on('console', message => { if (message.type() === 'error') errors.console++; });
      page.on('response', response => { if (response.status() >= 400) errors.http++; });
      page.on('requestfailed', () => errors.failedRequests++);
      const response = await page.goto(url.href, { waitUntil: 'load', timeout: 30000 });
      if (response && !response.ok()) throw new Error(`Document returned HTTP ${response.status()}`);
      if (new URL(page.url()).origin !== url.origin) throw new Error('Unexpected redirect.');
      if (ready) await page.locator(ready).waitFor({ state: 'visible', timeout: 10000 });
      if (font !== 100) await page.addStyleTag({ content: `:root { font-size: ${font}% !important; }` });
      await settle(page);
      const metrics = await page.evaluate(measure);
      const name = `${width}x${height}` + (colorScheme === 'dark' ? '-dark' : font === 200 ? '-large' : '');
      if (review) {
        const flag = text => warnings.add(`${name}: ${text}`);
        for (const item of metrics.covered) flag(`Fixed or sticky ${item.layer} covers ${item.tag} at y=${item.top}px. Check price, field and action together.`);
        metrics.headingTop = await page.evaluate(() => {
          const heading = [...document.querySelectorAll('h1')].find(el => el.getClientRects().length && el.offsetWidth > 2);
          return heading ? Math.round(heading.getBoundingClientRect().top) : null;
        });
        if (metrics.headingTop >= height && font === 100) notes.add(`${name}: Main heading starts below the screen. Is the subject clear before the choices?`);
        if (metrics.overflowPx) flag(`Page too wide by ${metrics.overflowPx}px. Inspect the widest child.`);
        if (metrics.brokenImages || metrics.missingAlt) flag('Inspect broken or unnamed images.');
        if (metrics.failedFonts) flag('Font load failed. Check the rendered type and fallback.');
        if (metrics.duplicateIds.length) flag('Check duplicate IDs.');
        if (metrics.missingAnchors.length) flag(`Broken in-page anchor links (${metrics.missingAnchors.join(', ')}). Connect each link to a real section ID or view.`);
        if (metrics.offscreenFocusable.length) flag(`Off-screen focusable controls (${metrics.offscreenFocusable.map(x => x.tag).join(', ')}). Add inert to closed off-canvas drawers.`);
        if (metrics.unnamedControls.length) flag(`Controls with no accessible name (${metrics.unnamedControls.join(', ')}). Keep aria-label or sr-only text when collapsing labels.`);
        if (metrics.brokenTabs) flag(`${metrics.brokenTabs} role="tab" controls with no role="tabpanel". Use button[aria-pressed] for filter chips.`);
        if (metrics.unpinnedSidebars.length) flag(`Tall desktop sidebar (${metrics.unpinnedSidebars[0].tag}) scrolls away with the page. Use sticky top-0 h-dvh.`);
        if (metrics.nonAsciiCode.length) flag(`Non-ASCII code identifiers or comments (${metrics.nonAsciiCode.join(', ')}). Keep code identifiers and comments in English.`);
        if (metrics.cellSpills.length) {
          const cell = metrics.cellSpills[0];
          flag(`${metrics.cellSpills.length} possible cell spills. Check row ${cell.row}, column ${cell.column} (zero-based). Inspect cells even inside a scrolling table.`);
        }
        const split = metrics.splitWords.find(item => item.tag.startsWith('button')) || metrics.splitWords[0];
        if (split) flag(`Check ${split.tag} at y=${split.top}px: one short word spans ${split.lines} lines. Inspect the available width.`);
        if (action) {
          const control = page.locator(action);
          const box = await control.boundingBox({ timeout: 3000 });
          metrics.actionTop = box && Math.round(box.y);
          if (!box || box.x < 0 || box.x + box.width > width) {
            flag('Main action hidden or outside the horizontal viewport. Check the path to it.');
          } else if (box.y < 0 || box.y + box.height > height) {
            notes.add(`${name}: Action y=${metrics.actionTop}. Scrolling is fine. Keep the subject, price and inputs in order.`);
          } else {
            metrics.actionCovered = await control.evaluate(el => {
              const b = el.getBoundingClientRect();
              return !el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
            });
            if (metrics.actionCovered) flag('Check the center of the main action for an overlay or disabled pointer events.');
          }
        }
        if (axe && font === 100 && [390, 1280].includes(width)) {
          metrics.accessibility = await accessibility(page, axe);
          const { failures, manual } = metrics.accessibility;
          metrics.contrast = {
            failed: failures.find(rule => rule.id === 'color-contrast')?.targets || [],
            manual: manual.find(rule => rule.id === 'color-contrast')?.count || 0,
          };
          for (const rule of failures) flag(`${rule.id}: ${rule.count} failures, first: ${rule.targets[0]}.`);
        }
      }
      for (const fullPage of [false, true]) {
        await page.screenshot({ path: path.join(output, `${name}-${fullPage ? 'full' : 'view'}.png`),
          fullPage, animations: 'disabled', caret: 'hide', timeout: 20000 });
      }
      if (review && name === '390x844') {
        // Reuse the loaded page. A fresh page at every width can miss stale layout state.
        report.resize = [];
        for (const next of [768, 1280, 390]) {
          await page.setViewportSize({ width: next, height });
          await settle(page);
          const after = await page.evaluate(measure);
          report.resize.push({ width: next, overflowPx: after.overflowPx, splitWords: after.splitWords, covered: after.covered });
          if (after.covered.length) warnings.add(`Live resize to ${next}px: check fixed layers over ${after.covered[0].tag}.`);
          if (after.overflowPx || after.splitWords.length) {
            warnings.add(`Live resize to ${next}px: ${after.overflowPx}px extra width, ${after.splitWords.length} split words. Compare with a fresh load.`);
          }
          await page.screenshot({ path: path.join(output, `resize-${next}.png`), animations: 'disabled', caret: 'hide' });
        }
      }
      if (review && Object.values(errors).some(Boolean)) warnings.add(`${name}: Check page errors and failed requests.`);
      report.runs.push({ name, ...metrics, errors });
      console.log(`${name}: overflow ${metrics.overflowPx}px, outside ${metrics.outside.length}, possible clips ${metrics.clipped.length}, split words ${metrics.splitWords.length}`);
      await page.close();
    }
    if (review) {
      report.notes = [...notes];
      for (const note of notes) console.log(`Visual check: ${note}`);
      report.warnings = [...warnings];
      if (warnings.size) {
        console.warn('REVIEW REQUIRED. Inspect each warning, fix confirmed issues and repeat the same run.');
        for (const warning of warnings) console.warn(warning);
        process.exitCode = 2;
      }
      console.log('Open the first-screen images. Check the main object, copy, totals, keyboard path and recovery separately.');
    }
    await writeFile(path.join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  } finally {
    await browser.close();
  }
}

module.exports = { driver, demo, measure, settle, textLines, axePath, accessibility };
if (require.main === module) {
  const args = process.argv.slice(2);
  const review = args[0] === '--review';
  const [target, output, ready, action] = review ? args.slice(1) : args;
  if (!target || !output) {
    console.error('node scripts/capture.cjs [--review] demo|http://localhost:3000 new-output-folder [ready-selector] [main-action-selector]');
    process.exitCode = 1;
  } else {
    scan(target, output, ready, review, action).catch(error => {
      console.error(error.message);
      process.exitCode = 1;
    });
  }
}

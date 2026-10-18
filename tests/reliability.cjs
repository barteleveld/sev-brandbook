const { test } = require('node:test');
const assert = require('node:assert/strict');
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require('C:/Users/barte/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')); }
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const artifacts = path.resolve(__dirname, '../../.quality/brandbook');
fs.mkdirSync(artifacts, { recursive: true });

const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

test('brandbook: responsive layout, cards, timeline, photos and motion preferences', async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  try {
    for (const width of [1440, 1024, 390, 320]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.locator('.story-ball').count(), 0);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `page overflows at ${width}px`);
      const photoCards = await page.locator('.dept').evaluateAll(elements => elements.every(element => getComputedStyle(element).backgroundImage.includes('url(')));
      assert.equal(photoCards, true, `department photo missing at ${width}px`);

      const cards = page.locator('.journey-card-flip, .dept-flip');
      for (let index = 0; index < await cards.count(); index++) {
        const button = cards.nth(index);
        await button.scrollIntoViewIfNeeded();
        await button.focus();
        await button.press('Enter');
        assert.equal(await button.getAttribute('aria-expanded'), 'true');
        assert.equal(await button.locator('[aria-hidden="false"]').count(), 1);
        const clipped = await button.locator('.journey-card-back, .dept-back').evaluate(element => {
          const bounds = element.getBoundingClientRect();
          return [...element.querySelectorAll('p, h3, strong')].some(copy => {
            const rect = copy.getBoundingClientRect();
            return rect.bottom > bounds.bottom + 1 || rect.top < bounds.top - 1;
          });
        });
        assert.equal(clipped, false, `card text clipped at ${width}px: ${await button.getAttribute('aria-label')}`);
        await button.press('Escape');
        assert.equal(await button.getAttribute('aria-expanded'), 'false');
      }

      const timeline = page.locator('.history-timeline');
      await timeline.scrollIntoViewIfNeeded();
      await timeline.focus();
      await timeline.press('End');
      await page.waitForFunction(() => document.querySelector('.scroll-arrow-next').disabled, null, { timeout: 5000 });
      await timeline.press('Home');
      await page.waitForFunction(() => document.querySelector('.scroll-arrow-prev').disabled, null, { timeout: 5000 });
      const timelineCards = await page.locator('.history-year').evaluateAll(elements => elements.map(element => {
        const rect = element.getBoundingClientRect();
        return { left: rect.left, right: rect.right, top: rect.top };
      }));
      for (let index = 1; index < timelineCards.length; index++) {
        assert.ok(timelineCards[index].left >= timelineCards[index - 1].right - 1);
        assert.ok(Math.abs(timelineCards[index].top - timelineCards[0].top) < 1);
      }

      const photo = page.locator('[data-lightbox]').first();
      await photo.scrollIntoViewIfNeeded();
      await photo.focus();
      await photo.press('Enter');
      assert.equal(await page.locator('.photo-lightbox').evaluate(element => element.open), true);
      await page.waitForFunction(() => document.querySelector('.photo-lightbox img').naturalWidth > 0);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.photo-lightbox').evaluate(element => element.open), false);
      assert.equal(await photo.evaluate(element => element === document.activeElement), true);

      await page.emulateMedia({ reducedMotion: 'reduce' });
      assert.equal(await page.locator('.history-mark-new').evaluate(element => getComputedStyle(element).opacity), '1');
      assert.equal(await page.locator('.chapter-sticky').first().evaluate(element => getComputedStyle(element).position), 'relative');
      await page.locator('.values-art').scrollIntoViewIfNeeded();
      assert.equal(await page.locator('.pitch-line').first().evaluate(element => getComputedStyle(element).strokeDashoffset), '0px');
      const broken = await page.locator('img[src]').evaluateAll(elements => elements.filter(image => image.complete && !image.naturalWidth).map(image => image.getAttribute('src')));
      assert.deepEqual(broken, []);
      assert.deepEqual(errors, []);
      await page.screenshot({ path: path.join(artifacts, `values-${width}.png`) });
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.locator('.values-art').scrollIntoViewIfNeeded();
      await page.locator('.values-pitch').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector('.values-pitch').classList.contains('is-drawn'));
      // Wait for the actual drawing transition, then inspect its final state.
      await page.waitForFunction(() => getComputedStyle(document.querySelector('.pitch-connection')).strokeDashoffset === '0px');
      await page.screenshot({ path: path.join(artifacts, `values-motion-${width}.png`) });

      for (const [scene, prefix] of [['.history-origin', 'logo'], ['.community-walk', 'walk']]) {
        await page.locator(scene).evaluate(element => window.scrollTo({ top: element.getBoundingClientRect().top + scrollY - innerHeight * .75, behavior: 'instant' }));
        await page.waitForFunction(([selector, name]) => Number(getComputedStyle(document.querySelector(selector)).getPropertyValue(name)) === 1, [scene, prefix === 'logo' ? '--logo-old-opacity' : '--walk-drone-opacity']);
        await page.screenshot({ path: path.join(artifacts, `${prefix}-start-${width}.png`) });
        await page.locator(scene).evaluate(element => window.scrollTo({ top: element.getBoundingClientRect().top + scrollY - innerHeight * .05, behavior: 'instant' }));
        await page.waitForFunction(([selector, name]) => Number(getComputedStyle(document.querySelector(selector)).getPropertyValue(name)) === 1, [scene, prefix === 'logo' ? '--logo-new-opacity' : '--walk-detail-opacity']);
        await page.screenshot({ path: path.join(artifacts, `${prefix}-end-${width}.png`) });
      }
      for (const selector of ['.journey-card-flip', '.dept-flip']) {
        const button = page.locator(selector).first();
        await button.scrollIntoViewIfNeeded();
        await button.click();
        await button.locator('.journey-card-inner, .dept-inner').evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished)));
        assert.equal(await button.locator('.journey-card-front, .dept-front').evaluate(element => getComputedStyle(element).visibility), 'hidden');
        assert.equal(await button.locator('.journey-card-back, .dept-back').evaluate(element => getComputedStyle(element).visibility), 'visible');
        await page.screenshot({ path: path.join(artifacts, `${selector.includes('journey') ? 'life-card' : 'team-card'}-${width}.png`) });
        await button.press('Escape');
      }
      console.log(`Verified ${width}px: ${await cards.count()} cards, timeline, modal, reduced motion, assets.`);
      await page.close();
    }

    const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    await page.goto(url);
    assert.equal(await page.locator('.hero h1').evaluate(element => getComputedStyle(element).opacity), '1');
    assert.equal(await page.locator('.journey-card-back').first().isVisible(), true);
    assert.equal(await page.locator('.history-mark-new').evaluate(element => getComputedStyle(element).opacity), '1');
    await page.close();
  } finally {
    await browser.close();
  }
});

import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import { routes } from '../src/data/routeMetadata.js';
import { PARK_MEDIA } from '../src/atlas/data/atlasMedia.js';

const require = createRequire(import.meta.url);

for (const [path, meta] of Object.entries(routes)) {
  test(`${path} loads directly and has accessible controls`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await page.setViewportSize({ width: 320, height: 730 });
    await page.addInitScript({ path: require.resolve('axe-core/axe.min.js') });
    const response = await page.goto('.' + path);
    expect(response.status()).toBe(200);
    await expect(page).toHaveTitle(meta.title);
    await expect(page.locator('h1')).toHaveCount(1);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const violations = await page.evaluate(async () => {
      const { violations } = await window.axe.run({
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      });
      return violations.map(v => [v.id, v.nodes.slice(0, 3).map(n => [n.target, n.failureSummary])]);
    });
    expect(violations).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('missing deep links have an HTTP 404 and a working way home', async ({ page }) => {
  const response = await page.goto('./no-such-page?key=1');
  expect(response.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found');
  await page.getByText('Back to home').click();
  await expect(page.locator('h1')).toContainText('Tony Yang');
});

test('damaged state storage stays untouched pending explicit confirmation', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('visitedStates', 'broken'));
  await page.goto('./usmap');
  await expect(page.getByText('Mark as visited')).toBeDisabled();
  await page.getByText('Clear log', { exact: true }).click();
  await page.getByText('Cancel', { exact: true }).click();
  expect(await page.evaluate(() => localStorage.getItem('visitedStates'))).toBe('broken');
});

test('portfolio links and text are present before JavaScript runs', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto(baseURL);
  await expect(page.locator('h1')).toContainText('Tony Yang');
  await expect(page.locator('#experience')).toContainText('Capital Group');
  await expect(page.locator('.folio-volume')).toHaveCount(2);
  await page.getByRole('link', { name: 'View projects' }).click();
  const live = page.locator('.live-projects a');
  await expect(live).toHaveCount(3);
  for (const [name, host] of [
    ['Riverline Poker', 'poker'],
    ['Industrial Horizon Worlds', 'industry'],
    ['Gallery', 'gallery'],
  ]) {
    const project = live.filter({ hasText: name });
    await expect(project).toHaveAttribute('href', `https://${host}.tonyyang972.com/`);
    await expect(project.locator('img')).toHaveJSProperty('complete', true);
    expect(await project.locator('img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
  }
  const repo = 'https://github.com/bb3696/file-upload-platform';
  await expect(page.getByRole('link', { name: 'View on GitHub' })).toHaveAttribute('href', repo);
  await expect(page.locator('.backend-project a')).toHaveCount(6);
  for (const link of await page.locator('.backend-project a').all()) {
    const href = await link.getAttribute('href');
    expect(href === repo || href.startsWith(repo + '/')).toBe(true);
  }
  await page.close();
});

test('old travel links still open the separate travel log', async ({ page, baseURL }) => {
  await page.goto('./projects#travel-log');
  await expect(page.locator('#travel-log')).toBeFocused();
  const target = new URL(page.url());
  expect(target.pathname.replace(/\/$/, '')).toBe(new URL(baseURL).pathname.replace(/\/$/, ''));
  expect(target.hash).toBe('#travel-log');
});

test('mobile menu returns focus and reaches experience, projects and the atlas', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('./');
  const menu = page.locator('.menu-control');
  await menu.click();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await page.locator('#primary').getByText('Experience').click();
  await expect(page.locator('#experience')).toBeFocused();
  await page.getByText('See projects').click();
  await expect(page.locator('h1')).toContainText('Selected projects');
  await expect(page.locator('.live-projects h2')).toHaveText(['Riverline Poker', 'Industrial Horizon Worlds', 'Gallery']);
  await menu.click();
  await page.locator('#primary').getByText('Travel log').click();
  await expect(page.locator('#travel-log')).toBeFocused();
  await page.locator('.folio-volume--02').click();
  await expect(page.locator('.states-shape')).toHaveCount(51);
  await page.getByText('Index', { exact: true }).click();
  await expect(page.locator('#travel-log')).toBeFocused();
});

test('pointer previews leave state selection intact and keyboard focus follows the state boundary', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('./usmap');
  await page.locator('.states-svg').scrollIntoViewIfNeeded();
  const moveToLabel = async abbr => {
    const box = await page.locator('.states-svg').getByText(abbr, { exact: true }).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  };
  const selectLabel = async abbr => {
    await moveToLabel(abbr);
    await page.mouse.down();
    await page.mouse.up();
  };
  await selectLabel('TX');
  await moveToLabel('NM');
  const texas = page.getByRole('button', { name: /^Select Texas,/ });
  await expect(texas).toHaveAttribute('aria-pressed', 'true');
  await expect(texas).toHaveCSS('outline-style', 'none');
  await expect(page.locator('.states-focus-outline')).toHaveCount(0);
  await expect(page.locator('.states-map-peek')).toContainText('New Mexico');
  await expect(page.locator('#state-selection-title')).toHaveText('Texas');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('button', { name: /^Select New Mexico,/ })).toBeFocused();
  await expect(page.locator('.states-focus-outline')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('#state-selection-title')).toHaveText('New Mexico');
  await selectLabel('HI');
  await expect(page.locator('#state-selection-title')).toHaveText('Hawaii');
});

test('park markers have distinct pointer targets, including close pairs, and zoom supports dragging', async ({ page }) => {
  await page.goto('./parks');
  const map = page.locator('.park-map-svg');
  const world = map.locator('.park-map-world');
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 960 });
    await map.scrollIntoViewIfNeeded();
    const missed = await map.locator('.park-map-dot').evaluateAll(dots => dots.filter(dot => {
      const r = dot.getBoundingClientRect();
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return hit?.closest('[role=button]') !== dot.closest('[role=button]');
    }).map(dot => dot.closest('[role=button]').getAttribute('aria-label')));
    expect(missed).toEqual([]);
  }
  for (const name of ['Kings Canyon', 'Sequoia', 'Carlsbad Caverns', 'Guadalupe Mountains']) {
    await map.getByRole('button', { name: new RegExp('^' + name + ',') }).click();
    await expect(page.locator('#park-dossier-title')).toHaveText(name);
  }
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect(world).toHaveAttribute('style', /matrix\(1.6,/);
  const before = await world.getAttribute('style');
  const box = await map.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 4, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect(world).not.toHaveAttribute('style', before);
  await expect(page.locator('#park-dossier-title')).toHaveText('Guadalupe Mountains');
  await page.getByRole('button', { name: 'Reset map view' }).click();
  await expect(world).toHaveAttribute('style', /matrix\(1, 0, 0, 1, 0, 0\)/);
});

test('travel pages align across screen sizes and keep long names readable', async ({ page }) => {
  for (const [route, frame, title] of [
    ['usmap', '.states-chart-grid', 'Massachusetts'],
    ['parks', '.parks-atlas-spread', 'Guadalupe Mountains'],
  ]) {
    await page.goto('./' + route);
    await page.getByRole('searchbox').fill(title);
    await expect(page.locator(frame + ' h3')).toHaveText(title);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 390, 768, 1024, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const result = await page.evaluate(selector => {
        const left = key => Math.round(document.querySelector(key).getBoundingClientRect().left);
        const content = document.querySelector(selector + ' h3').firstChild;
        const split = [...content.textContent.matchAll(/\S+/g)].filter(word => {
          const range = new Range();
          range.setStart(content, word.index);
          range.setEnd(content, word.index + word[0].length);
          return range.getClientRects().length > 1;
        });
        return [document.documentElement.scrollWidth, left(selector) - left('.atlas-masthead__inner'), left(selector) - left('.footer'), split.length];
      }, frame);
      expect(result, route + ' at ' + width).toEqual([width, 0, 0, 0]);
    }
  }
});

test('both travel posters download at print resolution with a mobile viewport and active filters', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const missing = [];
  for (const pattern of ['**/atlas/photos/acadia-small.webp', '**/thumbnails/Acadia_National_Park.jpg*']) {
    await page.route(pattern, route => {
      missing.push(pattern);
      return route.abort();
    });
  }
  for (const [path, search, filename] of [
    ['./parks/', 'Hot Springs', 'national-parks.png'],
    ['./usmap/', 'Hawaii', 'fifty-states.png'],
  ]) {
    await page.goto(path);
    await page.getByRole('searchbox').fill(search);
    const button = page.getByRole('button', { name: 'Export PNG' });
    const [file] = await Promise.all([page.waitForEvent('download'), button.click()]);
    expect(file.suggestedFilename()).toBe(filename);
    const image = sharp(await file.path());
    expect(await image.metadata()).toMatchObject({ format: 'png', width: 2880, height: 3600 });
    await expect(button).toBeEnabled();
  }
  // Acadia is outside the filter but still needs a stamp, even when both pictures fail.
  expect(missing).toHaveLength(2);
});

test('each park marker opens its own local photo and matching credit', async ({ page }) => {
  await page.goto('./parks');
  const panel = page.locator('.park-dossier-plate');
  await panel.scrollIntoViewIfNeeded();
  const markers = page.locator('.park-map-point');
  const labels = await markers.evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-label')));
  expect(labels).toHaveLength(64);
  for (const label of labels) {
    const name = label.split(',')[0];
    const media = PARK_MEDIA[name];
    await page.locator(`.park-map-point[aria-label="${label}"]`).press('Enter');
    await expect(page.locator('#park-dossier-title')).toHaveText(name);
    const image = panel.locator('img');
    await expect(image).toHaveAttribute('alt', media.alt);
    await expect(panel.getByRole('link')).toHaveAttribute('href', media.source);
    const src = await image.evaluate(async img => {
      await img.decode();
      return img.currentSrc;
    });
    expect([media.small, media.medium, media.webp].some(path => path && src.endsWith('/' + path)), name).toBe(true);
  }
});

test('a failed Hot Springs photo uses its illustration and recovers on reselection', async ({ page }) => {
  const pattern = '**/atlas/photos/hot-springs*.webp';
  await page.route(pattern, route => route.abort());
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('./parks');
  const search = page.getByRole('searchbox');
  await search.fill('Hot Springs');
  const panel = page.locator('.park-dossier-plate');
  await panel.scrollIntoViewIfNeeded();
  await expect(panel.getByRole('img')).toHaveAttribute('alt', 'Illustration of Hot Springs National Park');
  await expect(panel).toHaveText('Park illustration');
  await panel.getByRole('img').evaluate(img => img.decode());
  await page.unroute(pattern);
  await search.fill('Acadia');
  await expect(panel.getByRole('img')).toHaveAttribute('alt', PARK_MEDIA.Acadia.alt);
  await search.fill('Hot Springs');
  await expect(panel.getByRole('img')).toHaveAttribute('alt', PARK_MEDIA['Hot Springs'].alt);
  await panel.getByRole('img').evaluate(img => img.decode());
  await expect(panel.getByRole('link')).toHaveText('NPS photo');
});

test('park log, preview, bulk add and undo preserve the original visit', async ({ page }) => {
  await page.goto('./parks/');
  const count = page.locator('.passport-counter strong');
  await expect(count).toHaveText('32');
  await page.getByText('My log', { exact: true }).click();
  await expect(count).toHaveText('0');
  await page.getByRole('button', { name: 'Log a visit' }).click();
  await expect(count).toHaveText('1');
  await page.getByText('Tony’s log', { exact: true }).click();
  await expect(count).toHaveText('32');
  await page.getByText('My log', { exact: true }).click();
  await expect(count).toHaveText('1');
  await page.getByText('Manage visit log').click();
  await page.getByText('Add Tony’s 32 parks').click();
  await expect(count).toHaveText('32');
  await page.getByText('Undo last change').click();
  await expect(count).toHaveText('1');
  await page.getByText('Clear this log').click();
  await page.getByText('Clear all park marks').click();
  await expect(count).toHaveText('0');
  await page.getByText('Undo last change').click();
  await page.reload();
  await expect(count).toHaveText('1');
  expect(await page.evaluate(() => localStorage.getItem('visited_Yosemite'))).toBe('true');
});

test('state preset undo preserves numeric IDs, unknown values and D.C.', async ({ page }) => {
  const seed = [6, '11', 'old'];
  await page.addInitScript(value => localStorage.setItem('visitedStates', JSON.stringify(value)), seed);
  await page.goto('./usmap/');
  const coverage = page.locator('.states-coverage');
  await expect(coverage).toHaveAttribute('aria-label', /^1 of 50/);
  await page.getByText('Add Tony’s preset').click();
  await expect(coverage).toHaveAttribute('aria-label', /^37 of 50/);
  await page.getByText('Undo last change').click();
  await page.getByText('Tony’s log', { exact: true }).click();
  await page.getByText('My log', { exact: true }).click();
  await expect(coverage).toHaveAttribute('aria-label', /^1 of 50/);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('visitedStates')))).toEqual(seed);
});

test('disabled storage keeps temporary visits across routes and warns the visitor', async ({ page }) => {
  await page.addInitScript(() => {
    for (const key of ['localStorage', 'sessionStorage']) {
      Object.defineProperty(window, key, { get() { throw new Error('storage disabled'); } });
    }
  });
  await page.goto('./parks');
  await page.getByText('My log', { exact: true }).click();
  await page.getByRole('button', { name: 'Log a visit' }).click();
  await expect(page.getByRole('alert')).toContainText('Storage unavailable');
  await page.locator('.atlas-mastnav').getByText('States').click();
  await page.getByText('My log', { exact: true }).click();
  await page.getByText('Mark as visited', { exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Storage unavailable');
  await page.locator('.atlas-mastnav').getByText('Parks').click();
  await expect(page.locator('.passport-counter strong')).toHaveText('1');
});

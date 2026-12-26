# Atlas browser checks

These checks serve the root-path build locally on port 4293. They open all four pages at five viewport sizes and exercise keyboard navigation, touch, synthetic visit data, filters, map zoom and both PNG downloads. Evidence is written to the specified local directory.

```sh
npm ci
VITE_BASE_URL=/ npm run build
npx playwright install chromium
node qa/atlas/browser.cjs /tmp/atlas-evidence
```

Use `CHROME_BIN` to specify an existing Chromium executable and skip the browser installation. Use `ATLAS_WIDTH` to run one width from 1440, 1920, 768, 390 or 375. Set `ATLAS_ORIGIN` for an existing local root-path preview.

Run `npm run e2e` for the additional Playwright tests, including 320-pixel layouts, axe accessibility checks, navigation without JavaScript, visit isolation, blocked storage and 404 recovery. See the [main README](../../README.md) for browser and base path choices.

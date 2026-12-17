# Atlas release gates

The browser check starts a localhost static production preview, opens Home, Projects, Parks and Fifty States directly at five viewport sizes, takes initial and atlas screenshots, and then runs desktop and touch-sized interaction checks using only fictional browser storage. It never edits a public deployment.

From the repository root:

```sh
npm ci
VITE_BASE_URL=/ npm run build
# Install Playwright in a separate QA prefix to avoid changing application dependencies:
npm install --prefix /tmp/atlas-browser-tools --no-save playwright
/tmp/atlas-browser-tools/node_modules/.bin/playwright install chromium
ATLAS_PLAYWRIGHT=/tmp/atlas-browser-tools/node_modules/playwright node qa/atlas/browser.cjs /tmp/atlas-evidence
```

Set `CHROME_BIN` to use an already installed compatible Chromium. Set `ATLAS_WIDTH` to one of 1440, 1920, 768, 390, or 375 for a quick rerun. Set `ATLAS_ORIGIN` to use an existing localhost preview instead. For Lighthouse, build with `VITE_BASE_URL=/`, serve locally with `node qa/atlas/static.cjs` and audit both routes with Lighthouse default mobile throttling and desktop preset; keep the Lighthouse and Chromium versions and both environments in the comparison.

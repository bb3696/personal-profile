# Tony Yang · Personal portfolio

[tonyyang972.com](https://tonyyang972.com) uses React, Vite and React Router. The build produces a static site for Amplify Hosting or GitHub Pages. There is no application server, database or sign-in service.

| Path | Contents |
| --- | --- |
| `/` | Engineering experience, technical background, contact links and travel atlases |
| `/projects` | Live links to Riverline Poker, Industrial Horizon Worlds and Gallery, plus the File Upload Platform backend case study |
| `/parks` | National park map, park index, visit log and PNG passport |
| `/usmap` | State map, regional coverage, place index and PNG export |

## Development

Use Node.js 22.12+ or Node.js 24 and npm. Run these commands at the repository root.

```sh
npm ci
npm run dev
npm run lint
npm test
```

`npm run e2e` builds the production site and runs Playwright against a local static server. It uses installed Google Chrome by default. To use Playwright Chromium, run `npx playwright install chromium` and set `CHROME_CHANNEL=chromium`. Run `VITE_BASE_URL=/ npm run e2e` to test the custom-domain build. The [atlas browser checks](qa/atlas/README.md) also cover touch, keyboard map controls, PNG downloads and five viewport sizes.

## Build and hosting

| Host | Build command | Public base |
| --- | --- | --- |
| Amplify Hosting | `VITE_BASE_URL=/ npm run build` | `/` |
| GitHub Pages | `npm run build` | `/personal-profile/` |

For a local production preview, run `npm run preview` with the same `VITE_BASE_URL` as the build. Publish only `dist/`. The `dist-ssr/` directory contains build tools. The build pre-renders the portfolio and projects pages, generates the travel entry points and 404 document, and prepares the park PNG thumbnails. Running Vite by itself skips these steps.

Use the emitted route directories for direct links and configure unknown URLs to serve `404.html` with HTTP 404. The existing Amplify Hosting configuration uses [amplify.yml](amplify.yml) for the build and [customHttp.yml](customHttp.yml) for [response headers](https://docs.aws.amazon.com/amplify/latest/userguide/custom-headers.html). Verify the headers and error response on the chosen host after a deployment. The Jenkins pipeline checks and archives the site. It does not publish it.

## Maintaining the site

- Update contact destinations in `src/data/profile.js`, the experience in `src/pages/Home.jsx` and the project list in `src/pages/Projects.jsx`. Page titles and descriptions live in `src/data/routeMetadata.js`.
- Tony’s published visits come from `src/data/parkList.js` and `src/data/stateList.js`. Washington, D.C. is tracked separately from the 50 states. The two log views never merge automatically.
- Personal visits use the existing browser keys `visited_<park name>`, `parks-ledger-personal-v1` and `visitedStates`. They stay on the current origin. When browser storage is unavailable, edits remain in memory until a reload.
- Both travel pages render 2880 × 3600 PNG posters in the browser using the full active log, independent of filters. Park stamps use local NPS photos with an illustration or park code as a fallback.
- See [atlas data and credits](docs/atlas-sources.md) for the licensed photos, fonts and map data. The technology and social icons are from Devicon 2.18.0 under its [MIT license](src/assets/devicon/LICENSE). Park illustration originals stay in `public/thumbnails`. The build publishes only thumbnails used by the passport.

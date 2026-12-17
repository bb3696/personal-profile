# Field Index: two travel atlases

## Brief and constraints
Two volumes of one personal record. The park volume is about the experience of looking at a place; the state volume is about seeing the shape of a collection. The home page and /projects enter either volume directly. The portfolio biography, credentials, profile links, mail address, router, publishing mechanism and other personal information remain in place.

## Discovery: the shipped experience
Base commit: d7ec1593b67ccc613ec76f0afddd7f0272215949. The React 18/Vite application has four browser routes, a code-split page per URL, localStorage records and PNG export. Existing documentation supports both a project-prefix GitHub Pages build and the root custom domain; Amplify packages dist, Jenkins archives a zip, and its Deploy stage only lists artifacts. The packaged project has no backend. The audit found no previous test command or committed browser tests. Original lint and production build passed; the portfolio already fit its viewports.

- /parks: a uniform grayscale grid of poster illustrations, not personal photographs. No geographic plotting; checking off a park was easier than learning where it is. The personal record and a fresh browser’s empty checklist looked like conflicting answers. New content must distinguish owner presets, editable browser state and image source.
- /usmap: the original state map starts about 495 px down on a 1440 px viewport and 599 px on a 390 px phone. Tiny shapes were hard to navigate, its runtime map depended on a CDN, and a tap changed status without an inspection step.
- /projects: text-and-icon tiles did not show what made the two projects different. Its 38/50 counted Washington, DC as a state. Source data contains 37 states plus DC (74% of 50).
- Data floor: keep all 32 preset park labels and 38 jurisdiction entries, including original diacritics, punctuation, numeric FIPS representations and saved local false values. No verified visits have dates, routes, personal photos, mileage or city-level detail. None is inferred.
- The current NPS catalog has 64 parks, versus 63 in the baseline. Chiricahua is a separately sourced catalog addition only. See [sources](atlas-sources.md).

## Creative exploration
Below are design judgments made during selection, not measured product or Lighthouse scores. Each column is scored 1–5 relative to this brief.

|Parks concept|Visual|Originality|Usability|Map clarity|Story|Mobile|Performance|Feasibility|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|Field Notes: an image-led editorial atlas, close map and linked dossier|5|5|4|5|5|4|4|5|
|Collector’s passport: lead with a cabinet of illustrated park stamps|4|4|4|2|4|5|5|5|
|Survey station: dense geographic gazetteer, search/filters as the cover|3|3|5|5|2|3|5|5|

**Choose Field Notes.** The Yosemite photograph is a credited editorial plate, not a claim Tony took it. It sets the scale; the next chapter answers a useful question: “Where is this park and what does my log say?” Use the passport later rather than making the whole experience a game. No unsourced topographic contours, travel chronology or ornamental pseudo-data.

|States concept|Visual|Originality|Usability|Map clarity|Story|Mobile|Performance|Feasibility|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|Cartographic Plates: one readable map, independent regions and a place index|5|4|5|5|4|4|5|5|
|Regional dispatches: a scroll-led journey through regional chapters|4|4|3|3|3|4|3|4|
|Personal travel poster: collectible typographic wall map, sharing first|5|4|2|4|3|3|4|4|

**Choose Cartographic Plates.** The evidence is geographical, not chronological. Hatching carries visited status in a way color alone cannot; a distinct outline carries selection. The map has an accessible named alternative for the small states and district. AK and HI are real geometry in explicitly labelled composite insets. No invented roads or pins.

## Priorities implemented
1. Truth first: give each visit count a denominator, show DC independently, preserve old data in place and distinguish a fresh preview from this visitor’s own record.
2. Make geography useful: local Census boundaries, real NPS representative locations and U.S. territory insets; selected shape/point synchronized with dossier, filter and named entry.
3. Make the products legible at phone size. No desktop flyout is the only way to find or edit an entry. Touch, keyboard and pointer selection are independent from explicit edit actions.
4. Strong visual signatures: local Newsreader + Inter, shared masthead and small issue numbering; olive/umber + Yosemite for one, navy hatching, grid and stamp for the other.
5. Production ergonomics: local assets, responsive WebP, lazy export/download and page chunks, root and project-prefix route documents, and executable regression tests.

## Maintenance
- Route metadata is defined once in src/data/routeMetadata.js. Vite uses the same records to emit static route shells; React updates metadata on client-side navigation.
- The shared AtlasShell and FolioIndex establish navigation, type, focus and cover imagery without forcing the two products into identical layouts.
- Individual modules under src/atlas/parks and src/atlas/states own projection, interaction or persistence. The immutable source manifests are under src/atlas/data. The source topology is loaded only when an atlas needs it; the home page loads a pre-rendered simplified vector.
- Regenerate the static homepage choropleth with `node scripts/build-state-cover.mjs` after changing preset state membership. It is derived from local Census topology, not a hand-drawn outline.
- Vite builds still support `VITE_BASE_URL=/ npm run build` and default `npm run build` for the /personal-profile/ prefix. Matching HTML route shells are emitted for /parks, /usmap and /projects. Root deep links still depend on the host serving directory indexes or applying its SPA rewrite. No host settings changed.
- No runtime maps service, NPS API token, foreign photo requests, analytics, backend, new paid API or recurring service. Maps and photographs are shipped as static assets.
- Fonts: Inter Variable from @fontsource-variable/inter 5.3.2 and Newsreader Variable from @fontsource-variable/newsreader 5.3.1. Latin-only WOFF2 assets and the upstream OFL notices are in src/assets/type. Browser fallback fonts cover out-of-subset glyphs.

## Known limits
Projections use simplified Census boundaries, and park markers are representative points, not legal park boundaries. No verification on a physical touchscreen or Safari unless explicitly recorded in the final QA report. Browser-local logs do not sync across devices. Clearing browser storage clears edits. The original per-park representation contains no way to distinguish never-used from completely empty historical browsers with no keys; the new explicit empty marker disambiguates future clears. No attempt is made to manufacture missing history.

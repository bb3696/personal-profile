# Independent travel atlas design review

## Original experience — verified on the pinned baseline

- Baseline commit: `d7ec1593b67ccc613ec76f0afddd7f0272215949`.
- Independent real Chromium review of its built GitHub Pages configuration at 1440×900 and 390×844 included `/parks`, `/usmap` and `/projects`. The original jsDelivr response was fulfilled from its matching cached topology for reproducibility; CSS used system fallback for the blocked remote font. This is a source baseline, not a claim of pixel-identical live deployment. The QA baseline distinguishes its separate live browser inspection.
- At 1440, the park grid and states map start around y=495; at 390, around y=599. The ~350×220 phone map scales its already small abbreviations below 4 CSS px and has no readable parallel list. Its click targets toggle visitation directly rather than separating selection from editing.
- The parks view uses visually repetitive grayscale poster illustrations in a uniform grid, no geographic map, and no detailed explanation of what is baseline owner data versus this browser's checklist. Nearby language calls the illustrations photos; only provenance-backed photographic assets should be described as photos.
- The (unseeded) browser correctly started at zero. The Projects cards separately show Tony's preset. The original preset is 32 of 63 parks and 37 states plus Washington, DC; the legacy project shows 38/50 because it includes DC. The expanded 64-park catalog is additive: Chiricahua is a separately verified listing, marked unvisited, with no changes to Tony's 32 historical marks.
- The baseline pinned routes returned HTTP 200 at both widths, with no detected x-overflow, uncaught browser errors, or broken loaded pictures under this test. These are regression expectations, not claims that these classes of defect existed in the baseline.
- The current PNG export, all localStorage labels and boolean strings, `visitedStates` payload, and direct links under both root and GitHub Pages prefixes are preservation surfaces. The original manually tracked status does not contain visit dates.

## Design decision assessment

| Product | Option | Independent assessment |
| --- | --- | --- |
| Parks | Cinematic field journal | Strongest: authentic landscape-led entrance; the map and matched list carry the usable atlas, editorial chapters and earned stamps reflect real records. Cost is controlling photo weight and contrast at unpredictable crops. |
| Parks | Passport-first collection | Clear owner-versus-own story and friendly on mobile, but stamps would crowd the first fold and make photography secondary. Best as a later layer. |
| Parks | Geographic gazetteer | Excellent lookup efficiency and straightforward delivery, but tabular/search-first appearance undercuts the memorable portfolio brief. Reuse lookup behavior rather than its visual hierarchy. |
| States | Cartographic plate with expandable companion index | Strongest: keeps geographic form central and gives small shapes and touch users an accurate parallel interface. Allows a legible mobile composition without inventing travel routes. |
| States | Poster-first graphic | Attractive still image and least interaction overhead, but selection, editing and regional drill-down would sit outside the dominant composition. |
| States | Chapter-by-region journey | A strong editorial structure with travel dates; the source only records status, so a timeline or connected journey line would overstate the facts. Use independent regional totals as evidence-based context. |

## Refinement acceptance

1. Initial and detail views at 1920, 1440, 768, 390 and 375 CSS px. No clipped running heads, overlapping map labels, runaway title wraps, horizontal scrolling, or accidental empty bands.
2. Mobile map remains a geographic object; its smallest objects have clear named alternatives. Hover and focus reveal comparable context; keyboard and touch do not require precision tapping the map. Separate focus, active selection, and visited status with shape/outline plus readable labels.
3. No trigger that changes visit data without explicit intent. Original key names and browser records remain intact across route changes and reload. Export keeps DC separate from the fifty; all visit dates/photographers are identified as sourced or absent.
4. Review visible focus, route/skip order, actual hit area, color contrast, and reduced-motion behavior. Check responsive images and absence of unrelated changes to the site.

## Build iteration review log

### Round 1 — integrated compositional review (19:48 UTC)

All three routes were captured with a production build at 375, 390, 768, 1440 and 1920 CSS px. 15/15 cases had no detected x-overflow, failed HTTP resource, broken loaded image or uncaught browser error. On both atlas routes, the first keyboard control was the skip link; the park title used two lines and states used one at every tested width.

- **Parks:** Strong green cover, credible Yosemite plate and distinctive editorial typography. At 768, the State / territory select arrow coincided with the next filter cell and the match count wrapped. At phone widths the two territory captions crowded each other. At 1440 the next chapter was hidden behind a 113 px after-summary blank space. The coordinate badge needed explicit representative-location context, not an apparent photo geotag. Recommended a sharper chapter cue, shortened inset labels with full names in the caption, contained form controls and a clear selection announcement.
- **States:** Plate at y≈380 on 375 (frame) was an improvement on the original y≈599 at 390. On 1440/1920 the actual map began at y≈528/552, so southern geography and insets were cropped from the first viewport. White MI text partly landed in pale Lake Michigan (1.17:1 contrast); the Pacific annotation ran into California; at 768 a single VT chip orphaned on the next row. The selected burnt outline against a dark blue visited polygon was only 1.07:1 by WCAG luminance math. Recommended a correctly placed state label, protected cartographic annotations, balanced Atlantic key, less desktop vertical whitespace and a two-tone map focus/selection stroke.
- **Portfolio:** New photography/map artwork connects both product entry points. At 1440 the thumbnails began near y=503, after a roughly 125px introduction-to-divider gap; reducing the Projects-only gap would give both entry points more prominence without changing unrelated page styling.

Review was shared with the corresponding implementers. These are observations of the first candidate, not claims that they remain in the current code.

The independent interaction and accessibility extension at 375 and 1440 yielded 20/20 scripted actions across both products and Projects (including seeded legacy visit data through reload). Axe found a serious spoken-label mismatch across the brand, 8 park rows, and 64 state controls (Atlantic shortcuts, regional selectors, place index); it also found footer contrast at 3.58:1 on Projects. These were not inferred from appearance alone.

### Round 2 — responsive grouping, map annotation and accessible naming (19:51 UTC)

Captured actual revised pages at 375, 390, 768, 1440 and 1920; all tested routes maintained zero horizontal overflow and no detected unloaded resources or JavaScript errors. Tested 320 separately as a reflow stress case and passed 30/30 scripted actions across 320/375/1440, using actual Playwright touch at the phone widths (separate keyboard skip/map selection checks use keyboard by design). The synthetic stored state payload included a numeric FIPS ID, DC and an opaque legacy value; the requested edit added only the chosen visit. The park checklist likewise kept all other entries and a foreign test key.

- **Parks verified:** the intermediate filter arrangement now uses a clean two-row grouping at tablet, with the control arrows contained. The representative location badge gained “PARK REF.”; the abbreviated insets and announced selection fit the narrow meta row. The chapter appears sooner after the summary. The 8 park row spoken labels now pass axe. **New geography finding:** Florida points Biscayne (697.15, 438.93), Everglades (687.61, 442.42), and Dry Tortugas (659.96, 458.66) fell within the two inset rectangle bounds. Recommended moving the inset frames below the southern mainland with explicit non-overlap tests; they should never be mistaken for American Samoa or USVI points.
- **States verified:** the dark visited feedback uses a clear white-and-burnt double outline; Michigan moved onto its peninsula, Pacific labels no longer sit behind California, and the Atlantic key fits coherently at tablet. Tony's published preview versus personal edits is explicitly identified. Desktop map SVG starts at y≈465/490 rather than 528/552 (1440/1920); the first fold now shows more of the actual object. The state index, region controls and Atlantic key all cleared the initial label-content finding. Recommended clarifying that dim shapes are outside active filters, not unvisited.
- **Projects verified:** at 375, the first folio image starts at y≈343, compared with y≈424 initially. Both inherited navigation links still work, and the shared footer color passed after a scoped adjustment. Projects' own small kicker triggered a 4.49:1 a11y contrast finding; recommended scoped darker accent, not a global restyling.
- **Shared remaining issue:** the updated brand override still failed axe label-in-name (one element on each atlas, down from 9 and 65 elements respectively). Recommended removing the override and giving the actual visible words explicit DOM spacing to honor speech navigation.

### Round 3 — geographic accuracy, labels, and final acceptance (19:53–19:54 UTC)

- The Parks territory boxes now sit below the southern mainland. Florida's three keys are plainly outside them in the 390 and 1440 atlas-detail screenshots. Independent DOM geometry checks counted all **64** markers and zero non-territory marker centers in the two inset frames at every reviewed width. The selected name, representative coordinate label, and distinct visit icon remain legible apart from the intentionally small secondary map labels. Every point retains a named index alternative.
- The final States plate at 1920 shows the full contiguous outline and both AK/HI insets in the first fold, with Michigan's abbreviation over Michigan and a white/dark selection pair visible against hatched visits. The preview indicator makes the published data distinct from browser tracking. At 375, the map, separate key and detail remain usable without relying on a desktop hover.
- The shared masthead is now named from its visible DOM content (no mismatching override). The darkened *Projects* kicker remained consistent with the existing brand palette. Both project cover cards are substantively visible above the fold at 1440, beginning near y=434.
- Independent fresh-build rechecks on `/parks`, `/usmap`, and `/projects` across **320, 375, 390, 768, 1440, and 1920 CSS px: 18/18**. Zero x-overflow, uncaught page exceptions, failed HTTP resources, broken loaded images, and detected axe violations for the WCAG 2 A/AA, WCAG 2.1 A/AA and best-practice tags. The first tab remains “Skip to atlas” on both atlases. Automated checks do not substitute for testing on physical iOS devices, VoiceOver or other assistive technology.
- Lighthouse's compressed, route-document localhost run recorded **Parks desktop 100 and mobile 93 performance; States desktop 100 and mobile 97 performance; accessibility, best practices and SEO 100** in all four runs. Parks mobile LCP was 2.77 s, States 2.30 s. These are laboratory snapshots, not live hosting metrics: uncompressed runs were slower, and serving the route-specific HTML is necessary for early hero discovery and per-page metadata. Earlier traces found a lazy route fallback/footer composition measurement (around 0.063 mobile CLS), not an unloading marker or moving map problem. Final lab numbers should be taken from the release QA artifact if repeated after that footer fix.

### Independent design rubric

| Criterion | Parks | States | Evidence and remaining headroom |
| --- | ---: | ---: | --- |
| Visual impact `/25` | 24 | 23 | Yosemite landscape, type, plate credit, deep-green cover; States' indigo hatching, composite projection, specimen-stamp detail and editorial cuts. A restrained map-heavy landing is less cinematic than the Parks cover by design. |
| Interaction quality `/20` | 18 | 18 | Filter/search synchronization, roving focus, selection versus explicit editing, presets and state detail. The parks map uses stepped zoom rather than a general-purpose map control; the States map delegates tiny target geometry to its key/index rather than adding gestures. |
| Originality and storytelling `/15` | 14 | 14 | Field journal / cartographic plate have distinct voices under one imprint. Progress and regions use actual records; no invented itinerary. Narrative depth is bounded by the absence of dates and by the curated image subset. |
| Usability and accessibility `/15` | 14 | 14 | Keyboard skip, non-color status, named alternatives, reported zero automated rule errors, touch regressions and safe storage behavior. Physical screen-reader/device coverage remains unverified. |
| Mobile responsiveness `/10` | 9 | 9 | Demonstrated 320–390 reflow and a readable 768 tablet layout. Tight map labels are secondary, with touch targets and index alternatives. |
| Engineering quality `/10` | 9 | 9 | Scoped route CSS and modules, local geographic source and image provenance, geometry invariants, component route links, and legacy storage tests; deployment parity remains to be confirmed on the authorized production host. |
| Performance `/5` | 4 | 5 | Actual Lighthouse performance of 100/93 and 100/97 on compressed local desktop/mobile, respectively. The photographic LCP remains the slower route on the simulated mobile link. |
| **Independent total `/100`** | **92** | **92** | Judgement supported by captured viewports and measured lab evidence, not an awards or production claim. |

**Deployment sign-off:** Ready for candidate review and private staging checks. Do not infer production readiness from localhost alone; verify route-document serving, compression and the final browser matrix against a non-production deployment before any authorized production release.
